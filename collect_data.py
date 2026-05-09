import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import os
import time

# ═══════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════
MOTS = ['hello', 'thanks', 'yes', 'no', 'goodbye', 'help', 'water', 'eat', 'love', 'please']
NB_SEQUENCES = 30
NB_FRAMES = 30
DATA_DIR = 'C:/sign_language_project/data/lstm_data'

# Créer les dossiers
for mot in MOTS:
    for seq in range(NB_SEQUENCES):
        os.makedirs(f'{DATA_DIR}/{mot}/{seq}', exist_ok=True)

# ═══════════════════════════════════════
# TÉLÉCHARGER LE MODÈLE MEDIAPIPE
# ═══════════════════════════════════════
import urllib.request

model_path = 'C:/sign_language_project/hand_landmarker.task'
if not os.path.exists(model_path):
    print("Téléchargement du modèle MediaPipe...")
    url = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'
    urllib.request.urlretrieve(url, model_path)
    print("✅ Modèle téléchargé !")

# ═══════════════════════════════════════
# INITIALISER MEDIAPIPE
# ═══════════════════════════════════════
BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = HandLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model_path),
    running_mode=VisionRunningMode.IMAGE,
    num_hands=1
)

# ═══════════════════════════════════════
# FONCTION EXTRACTION LANDMARKS
# ═══════════════════════════════════════
def extract_landmarks(frame, detector):
    rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
    result = detector.detect(mp_image)
    if result.hand_landmarks:
        lm = result.hand_landmarks[0]
        return np.array([[p.x, p.y, p.z] for p in lm]).flatten()
    return np.zeros(63)

# ═══════════════════════════════════════
# COLLECTE
# ═══════════════════════════════════════
cap = cv2.VideoCapture(0)
print("🎬 Collecte de données — Appuie sur Q pour quitter")

with HandLandmarker.create_from_options(options) as detector:
    for mot in MOTS:
        for seq in range(NB_SEQUENCES):
            print(f"\n📝 Mot: {mot.upper()} | Séquence: {seq+1}/{NB_SEQUENCES}")

            # Countdown
            for countdown in range(3, 0, -1):
                ret, frame = cap.read()
                frame = cv2.flip(frame, 1)
                cv2.putText(frame, f'MOT: {mot.upper()}', (20, 60),
                           cv2.FONT_HERSHEY_SIMPLEX, 1.5, (0, 255, 0), 3)
                cv2.putText(frame, f'Seq {seq+1}/{NB_SEQUENCES}', (20, 110),
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (255, 255, 255), 2)
                cv2.putText(frame, f'Pret dans: {countdown}', (20, 170),
                           cv2.FONT_HERSHEY_SIMPLEX, 1.2, (0, 165, 255), 3)
                cv2.imshow('Collecte ASL', frame)
                cv2.waitKey(1000)

            # Enregistrement
            for frame_num in range(NB_FRAMES):
                ret, frame = cap.read()
                frame = cv2.flip(frame, 1)

                # Affichage
                cv2.putText(frame, f'ENREGISTREMENT: {mot.upper()}', (20, 60),
                           cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
                cv2.putText(frame, f'Frame {frame_num+1}/{NB_FRAMES}', (20, 100),
                           cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 0), 2)

                # Barre de progression
                progress = int((frame_num / NB_FRAMES) * frame.shape[1])
                cv2.rectangle(frame, (0, frame.shape[0]-20),
                             (progress, frame.shape[0]), (0, 255, 0), -1)

                cv2.imshow('Collecte ASL', frame)

                # Sauvegarder landmarks
                landmarks = extract_landmarks(frame, detector)
                np.save(f'{DATA_DIR}/{mot}/{seq}/{frame_num}.npy', landmarks)

                if cv2.waitKey(33) & 0xFF == ord('q'):
                    cap.release()
                    cv2.destroyAllWindows()
                    exit()

            print(f"✅ Séquence {seq+1} sauvegardée !")

cap.release()
cv2.destroyAllWindows()
print("\n🎉 Collecte terminée !")