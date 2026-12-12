from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.course import Course, Exercise, Lesson, Skill, Unit
from app.schemas.exercise import parse_exercise_payload


def _mc(
    prompt: str,
    choices: list[str],
    correct_index: int,
    *,
    prompt_lang: str | None = None,
    hint: str | None = None,
) -> dict:
    return {
        "type": "multiple_choice",
        "prompt": prompt,
        "prompt_lang": prompt_lang,
        "choices": choices,
        "correct_index": correct_index,
        "hint": hint,
    }


def _tb(
    prompt: str,
    correct_tokens: list[str],
    distractors: list[str],
    *,
    prompt_lang: str = "en",
    target_lang: str = "es",
    accepted_answers: list[str] | None = None,
    hint: str | None = None,
) -> dict:
    # Deterministic interleaving keeps the word bank shuffled without runtime randomness
    bank = list(correct_tokens) + list(distractors)
    bank.sort(key=lambda w: (len(w), w.lower()))
    return {
        "type": "translate_bank",
        "prompt": prompt,
        "prompt_lang": prompt_lang,
        "target_lang": target_lang,
        "word_bank": bank,
        "correct_tokens": correct_tokens,
        "accepted_answers": accepted_answers or [],
        "hint": hint,
    }


def _mp(
    pairs: list[tuple[str, str]],
    *,
    left_lang: str = "es",
    right_lang: str = "en",
) -> dict:
    return {
        "type": "match_pairs",
        "prompt": "Tap the matching pairs",
        "left_lang": left_lang,
        "right_lang": right_lang,
        "pairs": [{"left": left, "right": right} for left, right in pairs],
    }


def _fb(
    sentence: str,
    choices: list[str],
    correct_answer: str,
    *,
    sentence_lang: str = "es",
    translation: str | None = None,
    hint: str | None = None,
) -> dict:
    return {
        "type": "fill_blank",
        "prompt": "Fill in the blank",
        "sentence": sentence,
        "sentence_lang": sentence_lang,
        "translation": translation,
        "choices": choices,
        "correct_answer": correct_answer,
        "hint": hint,
    }


def _ta(
    prompt: str,
    accepted_answers: list[str],
    *,
    prompt_lang: str = "en",
    target_lang: str = "es",
    hint: str | None = None,
) -> dict:
    return {
        "type": "type_answer",
        "prompt": prompt,
        "prompt_lang": prompt_lang,
        "target_lang": target_lang,
        "accepted_answers": accepted_answers,
        "hint": hint,
    }


COURSES_DATA: list[dict] = [
    {
        "from_language": "en",
        "to_language": "es",
        "title": "Spanish",
        "flag": "🇪🇸",
        "units": [
            {
                "position": 1,
                "title": "Everyday Basics",
                "description": "Learn greetings, basic food vocabulary, and family words",
                "color": "#58CC02",
                "skills": [
                    {
                        "position": 1,
                        "title": "Greetings",
                        "icon": "wave",
                        "levels": [
                            [
                                _mc("How do you say 'Hello' in Spanish?", ["Hola", "Adiós", "Gracias", "Agua"], 0, hint="Starts with a silent H"),
                                _tb("Good morning", ["Buenos", "días"], ["noches", "hola", "gracias"], target_lang="es", accepted_answers=["Buenos dias"]),
                                _mp([("Hola", "Hello"), ("Adiós", "Goodbye"), ("Gracias", "Thank you"), ("Por favor", "Please")], left_lang="es"),
                                _fb("___ días, ¿cómo estás?", ["Buenos", "Buenas", "Adiós"], "Buenos", sentence_lang="es", translation="Good morning, how are you?"),
                                _ta("Type 'Thank you' in Spanish", ["Gracias", "gracias"], target_lang="es"),
                            ],
                            [
                                _mc("What does 'Buenas noches' mean?", ["Good morning", "Good night", "See you later", "Excuse me"], 1, prompt_lang="es"),
                                _tb("Nice to meet you", ["Mucho", "gusto"], ["hola", "adiós", "gracias"], target_lang="es"),
                                _mp([("Sí", "Yes"), ("No", "No"), ("Perdón", "Sorry"), ("De nada", "You're welcome")], left_lang="es"),
                                _fb("Hola, ¿cómo ___?", ["estás", "eres", "tienes"], "estás", sentence_lang="es", translation="Hello, how are you?"),
                                _ta("Type 'Goodbye' in Spanish", ["Adiós", "Adios", "adiós", "adios"], target_lang="es"),
                            ],
                        ],
                    },
                    {
                        "position": 2,
                        "title": "Food & Drink",
                        "icon": "utensils",
                        "levels": [
                            [
                                _mc("Which word means 'Water'?", ["El pan", "El agua", "La leche", "El café"], 1),
                                _tb("Coffee with milk", ["Café", "con", "leche"], ["agua", "pan", "té"], target_lang="es", accepted_answers=["Cafe con leche"]),
                                _mp([("El pan", "The bread"), ("El agua", "The water"), ("La manzana", "The apple"), ("El café", "The coffee")], left_lang="es"),
                                _fb("Yo bebo ___ por la mañana.", ["café", "pan", "manzana"], "café", sentence_lang="es", translation="I drink coffee in the morning."),
                                _ta("Type 'The bread' in Spanish", ["El pan", "el pan"], target_lang="es"),
                            ],
                            [
                                _mc("What does 'La cena' mean?", ["Breakfast", "Lunch", "Dinner", "Dessert"], 2, prompt_lang="es"),
                                _tb("I eat an apple", ["Yo", "como", "una", "manzana"], ["bebo", "pan", "agua"], target_lang="es", accepted_answers=["Como una manzana"]),
                                _mp([("El queso", "The cheese"), ("La sopa", "The soup"), ("El arroz", "The rice"), ("El té", "The tea")], left_lang="es"),
                                _fb("Quiero un vaso de ___, por favor.", ["agua", "queso", "arroz"], "agua", sentence_lang="es", translation="I want a glass of water, please."),
                                _ta("Type 'The milk' in Spanish", ["La leche", "la leche"], target_lang="es"),
                            ],
                        ],
                    },
                    {
                        "position": 3,
                        "title": "People & Family",
                        "icon": "users",
                        "levels": [
                            [
                                _mc("How do you say 'Mother' in Spanish?", ["El padre", "La madre", "El hermano", "La hija"], 1),
                                _tb("My brother and my sister", ["Mi", "hermano", "y", "mi", "hermana"], ["padre", "madre", "amigo"], target_lang="es"),
                                _mp([("El padre", "The father"), ("La madre", "The mother"), ("El hijo", "The son"), ("La hija", "The daughter")], left_lang="es"),
                                _fb("Ella es mi ___.", ["hermana", "hermano", "padre"], "hermana", sentence_lang="es", translation="She is my sister."),
                                _ta("Type 'My friend' (masculine) in Spanish", ["Mi amigo", "mi amigo"], target_lang="es"),
                            ],
                            [
                                _mc("What does 'Los abuelos' mean?", ["The parents", "The cousins", "The grandparents", "The uncles"], 2, prompt_lang="es"),
                                _tb("My family is big", ["Mi", "familia", "es", "grande"], ["pequeña", "casa", "son"], target_lang="es"),
                                _mp([("El tío", "The uncle"), ("La tía", "The aunt"), ("El primo", "The cousin"), ("La familia", "The family")], left_lang="es"),
                                _fb("Mi ___ trabaja en Madrid.", ["padre", "madre", "hermanos"], "padre", sentence_lang="es", translation="My father works in Madrid."),
                                _ta("Type 'The boy' in Spanish", ["El niño", "El nino", "el niño", "el nino"], target_lang="es"),
                            ],
                        ],
                    },
                ],
            },
            {
                "position": 2,
                "title": "Out & About",
                "description": "Talk about places in town, numbers, and everyday verbs",
                "color": "#1CB0F6",
                "skills": [
                    {
                        "position": 1,
                        "title": "Travel & Places",
                        "icon": "compass",
                        "levels": [
                            [
                                _mc("How do you say 'The train station'?", ["El aeropuerto", "La estación de tren", "El hotel", "La calle"], 1),
                                _tb("Where is the hotel?", ["¿Dónde", "está", "el", "hotel?"], ["qué", "es", "calle"], target_lang="es", accepted_answers=["Donde esta el hotel", "¿Dónde está el hotel?"]),
                                _mp([("El hotel", "The hotel"), ("La calle", "The street"), ("El museo", "The museum"), ("El boleto", "The ticket")], left_lang="es"),
                                _fb("Necesito un ___ para el tren.", ["boleto", "museo", "hotel"], "boleto", sentence_lang="es", translation="I need a ticket for the train."),
                                _ta("Type 'The airport' in Spanish", ["El aeropuerto", "el aeropuerto"], target_lang="es"),
                            ],
                            [
                                _mc("What does 'A la derecha' mean?", ["Straight ahead", "To the left", "To the right", "Around the corner"], 2, prompt_lang="es"),
                                _tb("I have a passport", ["Yo", "tengo", "un", "pasaporte"], ["maleta", "hotel", "quiero"], target_lang="es", accepted_answers=["Tengo un pasaporte"]),
                                _mp([("La maleta", "The suitcase"), ("El mapa", "The map"), ("La playa", "The beach"), ("La ciudad", "The city")], left_lang="es"),
                                _fb("La playa está cerca de la ___.", ["ciudad", "maleta", "pasaporte"], "ciudad", sentence_lang="es", translation="The beach is near the city."),
                                _ta("Type 'The map' in Spanish", ["El mapa", "el mapa"], target_lang="es"),
                            ],
                        ],
                    },
                    {
                        "position": 2,
                        "title": "Numbers & Time",
                        "icon": "clock",
                        "levels": [
                            [
                                _mc("Which number is 'Cinco'?", ["Three", "Four", "Five", "Six"], 2, prompt_lang="es"),
                                _tb("Three books and two pens", ["Tres", "libros", "y", "dos", "bolígrafos"], ["cuatro", "uno", "cinco"], target_lang="es", accepted_answers=["Tres libros y dos boligrafos"]),
                                _mp([("Uno", "One"), ("Dos", "Two"), ("Tres", "Three"), ("Cuatro", "Four")], left_lang="es"),
                                _fb("Tengo ___ años.", ["diez", "hora", "lunes"], "diez", sentence_lang="es", translation="I am ten years old."),
                                _ta("Type 'Seven' in Spanish", ["Siete", "siete"], target_lang="es"),
                            ],
                            [
                                _mc("How do you ask 'What time is it?'", ["¿Qué día es?", "¿Qué hora es?", "¿Cuántos hay?", "¿Dónde estás?"], 1),
                                _tb("Today is Monday", ["Hoy", "es", "lunes"], ["mañana", "martes", "ayer"], target_lang="es"),
                                _mp([("Hoy", "Today"), ("Mañana", "Tomorrow"), ("Ayer", "Yesterday"), ("La hora", "The hour")], left_lang="es"),
                                _fb("Son las ___ de la tarde.", ["cuatro", "lunes", "mañana"], "cuatro", sentence_lang="es", translation="It is four in the afternoon."),
                                _ta("Type 'Tomorrow' in Spanish", ["Mañana", "Manana", "mañana", "manana"], target_lang="es"),
                            ],
                        ],
                    },
                    {
                        "position": 3,
                        "title": "Common Verbs",
                        "icon": "zap",
                        "levels": [
                            [
                                _mc("What does 'Hablar' mean?", ["To eat", "To speak", "To sleep", "To walk"], 1, prompt_lang="es"),
                                _tb("I speak Spanish", ["Yo", "hablo", "español"], ["como", "leo", "inglés"], target_lang="es", accepted_answers=["Hablo espanol", "Yo hablo espanol"]),
                                _mp([("Comer", "To eat"), ("Beber", "To drink"), ("Leer", "To read"), ("Escribir", "To write")], left_lang="es"),
                                _fb("Nosotros ___ libros en la biblioteca.", ["leemos", "bebemos", "dormimos"], "leemos", sentence_lang="es", translation="We read books in the library."),
                                _ta("Type 'I want' in Spanish", ["Yo quiero", "Quiero", "yo quiero", "quiero"], target_lang="es"),
                            ],
                            [
                                _mc("Which verb means 'To live'?", ["Correr", "Vivir", "Abrir", "Comprar"], 1),
                                _tb("They walk in the park", ["Ellos", "caminan", "en", "el", "parque"], ["corren", "casa", "duermen"], target_lang="es"),
                                _mp([("Correr", "To run"), ("Caminar", "To walk"), ("Dormir", "To sleep"), ("Vivir", "To live")], left_lang="es"),
                                _fb("Ella ___ en una casa azul.", ["vive", "bebe", "corre"], "vive", sentence_lang="es", translation="She lives in a blue house."),
                                _ta("Type 'We speak' in Spanish", ["Nosotros hablamos", "Hablamos", "nosotros hablamos", "hablamos"], target_lang="es"),
                            ],
                        ],
                    },
                ],
            },
        ],
    },
    {
        "from_language": "en",
        "to_language": "fr",
        "title": "French",
        "flag": "🇫🇷",
        "units": [
            {
                "position": 1,
                "title": "Bonjour & Basics",
                "description": "Master French greetings, café essentials, and family",
                "color": "#58CC02",
                "skills": [
                    {
                        "position": 1,
                        "title": "Greetings",
                        "icon": "wave",
                        "levels": [
                            [
                                _mc("How do you say 'Hello' in French?", ["Bonjour", "Au revoir", "Merci", "Pardon"], 0),
                                _tb("Thank you very much", ["Merci", "beaucoup"], ["bonjour", "salut", "oui"], target_lang="fr"),
                                _mp([("Bonjour", "Hello"), ("Au revoir", "Goodbye"), ("Merci", "Thank you"), ("S'il vous plaît", "Please")], left_lang="fr"),
                                _fb("___, comment allez-vous ?", ["Bonjour", "Merci", "Oui"], "Bonjour", sentence_lang="fr", translation="Hello, how are you?"),
                                _ta("Type 'Thank you' in French", ["Merci", "merci"], target_lang="fr"),
                            ],
                            [
                                _mc("What does 'Bonne nuit' mean?", ["Good morning", "Good afternoon", "Good night", "See you soon"], 2, prompt_lang="fr"),
                                _tb("Yes, please", ["Oui,", "s'il", "vous", "plaît"], ["non", "merci", "salut"], target_lang="fr", accepted_answers=["Oui, s'il vous plait", "Oui s'il vous plait"]),
                                _mp([("Oui", "Yes"), ("Non", "No"), ("Salut", "Hi"), ("De rien", "You're welcome")], left_lang="fr"),
                                _fb("Enchanté de vous ___.", ["connaître", "manger", "parler"], "connaître", sentence_lang="fr", translation="Nice to meet you."),
                                _ta("Type 'Goodbye' in French", ["Au revoir", "au revoir"], target_lang="fr"),
                            ],
                        ],
                    },
                    {
                        "position": 2,
                        "title": "Café & Food",
                        "icon": "utensils",
                        "levels": [
                            [
                                _mc("Which word means 'The bread'?", ["Le lait", "Le pain", "L'eau", "Le fromage"], 1),
                                _tb("A coffee, please", ["Un", "café,", "s'il", "vous", "plaît"], ["thé", "pain", "lait"], target_lang="fr", accepted_answers=["Un cafe, s'il vous plait"]),
                                _mp([("Le pain", "The bread"), ("Le fromage", "The cheese"), ("L'eau", "The water"), ("La pomme", "The apple")], left_lang="fr"),
                                _fb("Je bois du ___ le matin.", ["café", "pain", "fromage"], "café", sentence_lang="fr", translation="I drink coffee in the morning."),
                                _ta("Type 'The croissant' in French", ["Le croissant", "le croissant"], target_lang="fr"),
                            ],
                            [
                                _mc("What does 'Le petit déjeuner' mean?", ["Breakfast", "Lunch", "Dinner", "Snack"], 0, prompt_lang="fr"),
                                _tb("I eat an apple", ["Je", "mange", "une", "pomme"], ["bois", "pain", "eau"], target_lang="fr"),
                                _mp([("Le thé", "The tea"), ("Le lait", "The milk"), ("La soupe", "The soup"), ("Le gâteau", "The cake")], left_lang="fr"),
                                _fb("Je voudrais un verre d'___.", ["eau", "pain", "gâteau"], "eau", sentence_lang="fr", translation="I would like a glass of water."),
                                _ta("Type 'The cheese' in French", ["Le fromage", "le fromage"], target_lang="fr"),
                            ],
                        ],
                    },
                    {
                        "position": 3,
                        "title": "People & Family",
                        "icon": "users",
                        "levels": [
                            [
                                _mc("How do you say 'The mother' in French?", ["Le père", "La mère", "Le frère", "La sœur"], 1),
                                _tb("My brother and my sister", ["Mon", "frère", "et", "ma", "sœur"], ["père", "mère", "ami"], target_lang="fr", accepted_answers=["Mon frere et ma soeur"]),
                                _mp([("Le père", "The father"), ("La mère", "The mother"), ("Le fils", "The son"), ("La fille", "The daughter")], left_lang="fr"),
                                _fb("C'est ma ___.", ["sœur", "frère", "père"], "sœur", sentence_lang="fr", translation="This is my sister."),
                                _ta("Type 'My friend' (masculine) in French", ["Mon ami", "mon ami"], target_lang="fr"),
                            ],
                            [
                                _mc("What does 'Les grands-parents' mean?", ["The parents", "The children", "The grandparents", "The cousins"], 2, prompt_lang="fr"),
                                _tb("My family lives in Paris", ["Ma", "famille", "habite", "à", "Paris"], ["mange", "ami", "Lyon"], target_lang="fr", accepted_answers=["Ma famille habite a Paris"]),
                                _mp([("L'oncle", "The uncle"), ("La tante", "The aunt"), ("Le cousin", "The cousin"), ("La famille", "The family")], left_lang="fr"),
                                _fb("Mon ___ travaille à Lyon.", ["père", "mère", "sœur"], "père", sentence_lang="fr", translation="My father works in Lyon."),
                                _ta("Type 'The boy' in French", ["Le garçon", "Le garcon", "le garçon", "le garcon"], target_lang="fr"),
                            ],
                        ],
                    },
                ],
            },
            {
                "position": 2,
                "title": "Daily Life",
                "description": "Navigate the city, tell time, and use everyday verbs",
                "color": "#CE82FF",
                "skills": [
                    {
                        "position": 1,
                        "title": "City & Travel",
                        "icon": "compass",
                        "levels": [
                            [
                                _mc("How do you say 'The train station' in French?", ["L'hôtel", "La gare", "La rue", "Le musée"], 1),
                                _tb("Where is the museum?", ["Où", "est", "le", "musée", "?"], ["gare", "hôtel", "rue"], target_lang="fr", accepted_answers=["Ou est le musee ?", "Où est le musée ?"]),
                                _mp([("La gare", "The train station"), ("L'hôtel", "The hotel"), ("Le billet", "The ticket"), ("La rue", "The street")], left_lang="fr"),
                                _fb("J'achète un ___ de train.", ["billet", "musée", "hôtel"], "billet", sentence_lang="fr", translation="I am buying a train ticket."),
                                _ta("Type 'The airport' in French", ["L'aéroport", "L'aeroport", "l'aéroport", "l'aeroport"], target_lang="fr"),
                            ],
                            [
                                _mc("What does 'À gauche' mean?", ["To the right", "To the left", "Straight ahead", "Behind"], 1, prompt_lang="fr"),
                                _tb("I have a suitcase", ["J'ai", "une", "valise"], ["carte", "gare", "billet"], target_lang="fr"),
                                _mp([("La valise", "The suitcase"), ("La carte", "The map"), ("La plage", "The beach"), ("La ville", "The city")], left_lang="fr"),
                                _fb("Paris est une grande ___.", ["ville", "valise", "carte"], "ville", sentence_lang="fr", translation="Paris is a big city."),
                                _ta("Type 'The beach' in French", ["La plage", "la plage"], target_lang="fr"),
                            ],
                        ],
                    },
                    {
                        "position": 2,
                        "title": "Numbers & Time",
                        "icon": "clock",
                        "levels": [
                            [
                                _mc("Which number is 'Cinq'?", ["Three", "Four", "Five", "Six"], 2, prompt_lang="fr"),
                                _tb("Two books and three pens", ["Deux", "livres", "et", "trois", "stylos"], ["un", "quatre", "cinq"], target_lang="fr"),
                                _mp([("Un", "One"), ("Deux", "Two"), ("Trois", "Three"), ("Quatre", "Four")], left_lang="fr"),
                                _fb("J'ai ___ ans.", ["dix", "lundi", "heure"], "dix", sentence_lang="fr", translation="I am ten years old."),
                                _ta("Type 'Seven' in French", ["Sept", "sept"], target_lang="fr"),
                            ],
                            [
                                _mc("How do you ask 'What time is it?' in French?", ["Quel jour sommes-nous ?", "Quelle heure est-il ?", "Où allez-vous ?", "Combien coûte-t-il ?"], 1),
                                _tb("Today is Monday", ["Aujourd'hui,", "c'est", "lundi"], ["demain", "mardi", "hier"], target_lang="fr", accepted_answers=["Aujourd'hui c'est lundi", "Aujourd'hui, c'est lundi"]),
                                _mp([("Aujourd'hui", "Today"), ("Demain", "Tomorrow"), ("Hier", "Yesterday"), ("L'heure", "The hour")], left_lang="fr"),
                                _fb("Il est ___ heures.", ["quatre", "demain", "lundi"], "quatre", sentence_lang="fr", translation="It is four o'clock."),
                                _ta("Type 'Tomorrow' in French", ["Demain", "demain"], target_lang="fr"),
                            ],
                        ],
                    },
                    {
                        "position": 3,
                        "title": "Everyday Verbs",
                        "icon": "zap",
                        "levels": [
                            [
                                _mc("What does 'Parler' mean?", ["To eat", "To speak", "To sleep", "To read"], 1, prompt_lang="fr"),
                                _tb("I speak French", ["Je", "parle", "français"], ["mange", "lis", "anglais"], target_lang="fr", accepted_answers=["Je parle francais"]),
                                _mp([("Manger", "To eat"), ("Boire", "To drink"), ("Lire", "To read"), ("Écrire", "To write")], left_lang="fr"),
                                _fb("Nous ___ un livre.", ["lisons", "buvons", "dormons"], "lisons", sentence_lang="fr", translation="We are reading a book."),
                                _ta("Type 'I want' in French", ["Je veux", "je veux"], target_lang="fr"),
                            ],
                            [
                                _mc("Which verb means 'To live'?", ["Courir", "Habiter", "Ouvrir", "Acheter"], 1),
                                _tb("They walk in the park", ["Ils", "marchent", "dans", "le", "parc"], ["courent", "maison", "dorment"], target_lang="fr"),
                                _mp([("Courir", "To run"), ("Marcher", "To walk"), ("Dormir", "To sleep"), ("Habiter", "To live")], left_lang="fr"),
                                _fb("Elle ___ dans une maison bleue.", ["habite", "boit", "court"], "habite", sentence_lang="fr", translation="She lives in a blue house."),
                                _ta("Type 'We speak' in French", ["Nous parlons", "nous parlons"], target_lang="fr"),
                            ],
                        ],
                    },
                ],
            },
        ],
    },
]


def seed_courses(db: Session) -> dict[str, Course]:
    """Idempotently seed Spanish and French courses, units, skills, lessons, and exercises."""
    courses_by_lang: dict[str, Course] = {}

    for course_data in COURSES_DATA:
        course = db.scalar(
            select(Course).where(
                Course.from_language == course_data["from_language"],
                Course.to_language == course_data["to_language"],
            )
        )
        if course is None:
            course = Course(
                from_language=course_data["from_language"],
                to_language=course_data["to_language"],
                title=course_data["title"],
                flag=course_data["flag"],
            )
            db.add(course)
            db.flush()

        courses_by_lang[course.to_language] = course

        has_units = db.scalar(select(Unit.id).where(Unit.course_id == course.id).limit(1))
        if has_units is not None:
            continue

        for unit_data in course_data["units"]:
            unit = Unit(
                course_id=course.id,
                position=unit_data["position"],
                title=unit_data["title"],
                description=unit_data["description"],
                color=unit_data["color"],
            )
            db.add(unit)
            db.flush()

            for skill_data in unit_data["skills"]:
                levels = skill_data["levels"]
                skill = Skill(
                    unit_id=unit.id,
                    position=skill_data["position"],
                    title=skill_data["title"],
                    icon=skill_data["icon"],
                    levels_count=len(levels),
                )
                db.add(skill)
                db.flush()

                for level_idx, exercises_data in enumerate(levels, start=1):
                    lesson = Lesson(skill_id=skill.id, level_index=level_idx)
                    db.add(lesson)
                    db.flush()

                    for ex_pos, raw_payload in enumerate(exercises_data, start=1):
                        validated = parse_exercise_payload(raw_payload)
                        db.add(
                            Exercise(
                                lesson_id=lesson.id,
                                position=ex_pos,
                                type=validated.type,
                                payload=validated.model_dump(),
                            )
                        )

    db.flush()
    return courses_by_lang
