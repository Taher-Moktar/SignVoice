# SignVoice

Application web qui reconnaît l'alphabet de la langue des signes américaine (ASL) avec la caméra, et le transforme en texte puis en voix.

Projet personnel fait en 2026 pendant mes études à l'ENET'Com Sfax.

## Fonctionnement

La caméra envoie une image toutes les 300 ms à l'API Flask. MediaPipe repère la main et recadre l'image, puis le modèle (EfficientNetB0 converti en TFLite) donne une probabilité pour chacune des 29 classes.

Côté React, une lettre n'est ajoutée que si elle revient dans la majorité des 8 dernières prédictions avec plus de 55 % de confiance. Sinon le texte se remplit de fausses lettres. Quand la personne fait une pause de 2,5 s, le mot est lu à voix haute.

Au début il fallait cliquer pour valider chaque lettre. Mon encadrante m'a fait remarquer que celui qui utilise l'appli ne connaît justement pas la langue des signes, donc il ne peut pas savoir si la lettre est bonne. J'ai changé pour que tout se fasse sans clic.

## Le modèle

EfficientNetB0 pré-entraîné sur ImageNet, adapté au dataset [ASL Alphabet](https://www.kaggle.com/datasets/grassknoted/asl-alphabet) (87 000 images, 29 classes). J'ai ajouté un global average pooling, une batch normalization et deux couches denses (512 et 256) avec dropout.

Entraînement en trois étapes sur Kaggle : base gelée, puis fine-tuning des dernières couches (lr 1e-5), puis fine-tuning plus profond (lr 1e-6), avec de l'augmentation de données. Le modèle final fait 98,44 % sur les images de test du dataset.

Ce qui m'a bloqué le plus longtemps : le modèle répondait "nothing" à tout. Je divisais les pixels par 255 au lieu d'utiliser le `preprocess_input` d'EfficientNet, et l'erreur était à la fois dans l'entraînement et dans l'API. J'ai aussi converti le modèle en TFLite parce que le `.keras` de Kaggle ne se chargeait pas avec ma version de Keras.

| Courbes d'apprentissage | Matrice de confusion |
|---|---|
| ![Courbes](docs/figures/learning_curves.png) | ![Confusion](docs/figures/confusion_matrix.png) |

## Le reste de l'appli

- français, anglais et arabe, mode sombre, version mobile avec caméra avant/arrière
- suggestions de mots pendant qu'on épelle, partage du texte
- comptes avec JWT, mots de passe hachés (bcrypt), code de réinitialisation par mail
- dictionnaire, quiz, défi du jour, classement, page admin

## Limites

- seulement l'alphabet, pas les mots. J et Z sont des gestes en mouvement en vrai ASL, le dataset les montre en image fixe
- le dataset est pris sur fond uni avec une bonne lumière, donc en conditions réelles c'est moins bon. M, N et T sont souvent confondues
- les codes de réinitialisation sont en mémoire, ils sont perdus si le serveur redémarre

Pour reconnaître des mots il faudrait un modèle séquentiel (LSTM) sur les points de la main. J'ai commencé un prototype dans `scripts/`.

## Lancer le projet

Le modèle `best_model_final.tflite` n'est pas dans le dépôt, il est dans les [Releases](https://github.com/Taher-Moktar/SignVoice/releases). Il faut le mettre dans `models/`.

Avec Docker :

```bash
copy .env.example .env
docker compose up --build
```

Dans `.env`, remplir au moins `JWT_SECRET_KEY` et `ADMIN_EMAILS`. L'appli est ensuite sur http://localhost:3000.

Sans Docker (Python 3.10 ou 3.11, Node 18+) :

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env

python backend/app.py     # prédiction, port 5000
python backend/auth.py    # comptes, port 5001

cd frontend
npm install
npm start                 # port 3000
```

Le fichier MediaPipe (`hand_landmarker.task`) se télécharge tout seul au premier lancement.

## Organisation

```
backend/
  app.py       API de prédiction
  auth.py      comptes, quiz, classement, admin
  config.py    lecture du .env
frontend/      React
models/        class_indices.json (+ le modèle à télécharger)
scripts/       collecte de données et prototype LSTM
tests/
docs/figures/
```

Technos : TensorFlow/Keras, MediaPipe, TFLite, Flask, SQLAlchemy, SQLite, React, i18next, Web Speech API.
