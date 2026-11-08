# SignVoice

Une application web qui traduit l'alphabet de la langue des signes américaine (ASL) en texte et en voix, en temps réel, avec la caméra d'un téléphone ou d'un ordinateur.


Je l'ai construite  à l'ENET'Com Sfax. Le modèle atteint 98,44 % de précision sur 17 400 images qu'il n'a jamais vues pendant l'entraînement, et il tourne assez vite pour suivre quelqu'un qui signe.

## L'idée de départ, et pourquoi je l'ai refaite

Ma première version demandait à l'utilisateur de cliquer pour valider chaque lettre détectée. Mon encadrante m'a fait remarquer le problème : la personne qui utilise l'application est celle qui ne connaît pas la langue des signes, donc elle n'a aucun moyen de savoir si la lettre proposée est juste.

J'ai tout repensé pour que l'utilisateur n'ait rien à faire. Il pointe la caméra, l'application ajoute les lettres toute seule quand elles sont stables, et quand la personne qui signe fait une pause, le mot entier est lu à voix haute.

## Comment ça marche

```
Caméra (React)
  │  image 224×224 encodée en Base64, toutes les 300 ms
  ▼
API Flask → MediaPipe détecte la main et recadre dessus
  │
  ▼
Prétraitement EfficientNet → EfficientNetB0 (TFLite) → 29 probabilités
  │
  ▼
React : vote sur les 8 dernières prédictions → lettre ajoutée si stable
        → pause de 2,5 s → lecture du mot entier
```

Une lettre n'est acceptée que si elle domine les 8 dernières prédictions, avec plus de 55 % de confiance, et reste stable plusieurs cycles de suite. Sans ça, le texte se remplissait de lettres parasites. Un délai de 2 secondes évite aussi les doublons quand on tient un geste.

## Le modèle

Je suis parti d'EfficientNetB0 pré-entraîné sur ImageNet, puis je l'ai adapté aux 29 classes du dataset [ASL Alphabet](https://www.kaggle.com/datasets/grassknoted/asl-alphabet) (87 000 images). Les couches ajoutées sont un average pooling global, une batch normalization, puis deux couches denses (512 et 256) avec du dropout.

L'entraînement s'est fait en trois phases : d'abord la base gelée (environ 85 %), puis le fine-tuning des dernières couches avec un learning rate de 1e-5 (95,5 %), puis un fine-tuning plus profond à 1e-6 (98,44 %). J'ai ajouté de l'augmentation de données (rotation, zoom, décalages, luminosité) pour que le modèle supporte mieux les conditions réelles.

## Ce qui m'a pris le plus de temps

**Le prétraitement.** Pendant des jours, le modèle répondait « nothing » à tout, et un de mes entraînements est resté à 3,4 %, soit exactement 1/29, le hasard. La cause était bête : EfficientNet attend sa propre fonction `preprocess_input`, et je divisais simplement les pixels par 255. Le même prétraitement doit être appliqué à l'entraînement et dans l'API, j'avais le bug aux deux endroits.

**La compatibilité des versions.** Un modèle `.keras` entraîné sur Kaggle ne se chargeait pas sur mon PC à cause d'une différence de version de Keras. Je l'ai converti en TFLite, qui ne dépend pas de la version et rend l'inférence plus légère.

**Les sessions Kaggle.** J'ai perdu plusieurs heures d'entraînement quand une session s'est coupée. Depuis, je sauvegarde le meilleur modèle à chaque epoch avec `ModelCheckpoint`.

## Autour du modèle

Le site est en français, anglais et arabe (avec la mise en page de droite à gauche), avec un mode sombre et un affichage mobile qui permet de basculer entre caméra avant et arrière. On peut copier le texte ou le partager sur WhatsApp, Messenger et Facebook, et des suggestions de mots apparaissent dès les premières lettres, parce que tout épeler est lent.

Il y a aussi un espace compte : inscription et connexion avec JWT, mots de passe hachés avec bcrypt, réinitialisation par un code à 6 chiffres envoyé par e-mail. Il donne accès à un dictionnaire ASL, un quiz, un défi quotidien, un classement et un tableau de bord.

## Ce que ça ne fait pas

- Seul l'alphabet est reconnu, pas les mots ni les phrases. J et Z demandent un mouvement en vrai ASL, alors que le dataset les montre en image fixe.
- Les 98,44 % sont mesurés sur le dataset, photographié sur fond uni et bien éclairé. Avec un fond chargé ou peu de lumière, la précision baisse. MediaPipe aide en isolant la main, mais ça reste la limite principale. Les lettres proches comme M, N et T sont les plus confondues.
- C'est un projet académique : la clé JWT et les identifiants e-mail doivent passer en variables d'environnement, et le panel d'administration n'a pas encore de contrôle de rôle.

La suite logique serait un modèle séquentiel (LSTM ou Transformer) sur les landmarks MediaPipe pour reconnaître des mots, avec un dataset comme WLASL, et des données collectées dans des conditions réelles.

## Lancer le projet

Il faut Python 3.10 ou 3.11 (TensorFlow ne gère pas encore les versions plus récentes) et Node.js 18 ou plus.

```bash
git clone https://github.com/Taher-Moktar/SignVoice.git
cd SignVoice

python -m venv .venv
.venv\Scripts\activate
pip install flask flask-cors tensorflow mediapipe pillow numpy \
            flask-sqlalchemy flask-bcrypt flask-jwt-extended flask-mail
```

Le modèle `best_model_final.tflite` est trop lourd pour le dépôt : il est dans l'onglet **Releases**, à placer dans `models/`. Le fichier de MediaPipe se télécharge tout seul au premier lancement.

```bash
python backend/app.py        # prédiction, http://localhost:5000
python backend/auth.py       # comptes, http://localhost:5001

cd frontend
npm install
npm start                    # http://localhost:3000
```

## Technologies

TensorFlow / Keras, EfficientNetB0, MediaPipe, TFLite, Flask, SQLAlchemy, SQLite, React, React Router, i18next, Web Speech API.

## Auteur

Taher Mokhtar, étudiant ingénieur en dernière année à l'ENET'Com Sfax. Avant ce projet, j'ai fait un stage chez Devwise sur de la vision par ordinateur avec YOLO (été 2025), puis chez Horizon Data sur la détection d'intrusions sur bus CAN avec de l'IA explicable (été 2026).

Je cherche un stage de fin d'études en machine learning et deep learning.

<!-- Contact : [LinkedIn](ton-lien) · ton.email@exemple.com -->
