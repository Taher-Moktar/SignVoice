import numpy as np
import os
from sklearn.model_selection import train_test_split
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint
import json

# ═══════════════════════════════════════
# CONFIGURATION
# ═══════════════════════════════════════
MOTS = ['hello', 'thanks', 'yes', 'no', 'goodbye', 'help', 'water', 'eat', 'love', 'please']
NB_SEQUENCES = 30
NB_FRAMES = 30
DATA_DIR = 'C:/sign_language_project/data/lstm_data'
MODELS_DIR = 'C:/sign_language_project/models'

# ═══════════════════════════════════════
# CHARGER LES DONNÉES
# ═══════════════════════════════════════
print("Chargement des données...")
X = []
y = []

for label, mot in enumerate(MOTS):
    for seq in range(NB_SEQUENCES):
        sequence = []
        for frame in range(NB_FRAMES):
            path = f'{DATA_DIR}/{mot}/{seq}/{frame}.npy'
            landmarks = np.load(path)
            sequence.append(landmarks)
        X.append(sequence)
        y.append(label)

X = np.array(X)  # (300, 30, 63)
y = to_categorical(y, num_classes=len(MOTS))

print(f"✅ Données chargées — X shape: {X.shape}")

# ═══════════════════════════════════════
# SPLIT TRAIN/TEST
# ═══════════════════════════════════════
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
print(f"Train: {X_train.shape} | Test: {X_test.shape}")

# ═══════════════════════════════════════
# MODÈLE LSTM
# ═══════════════════════════════════════
print("\nConstruction du modèle LSTM...")

model = Sequential([
    LSTM(64, return_sequences=True, input_shape=(NB_FRAMES, 63)),
    Dropout(0.2),
    LSTM(128, return_sequences=True),
    Dropout(0.2),
    LSTM(64, return_sequences=False),
    Dropout(0.2),
    Dense(64, activation='relu'),
    Dropout(0.3),
    Dense(len(MOTS), activation='softmax')
])

model.compile(
    optimizer='adam',
    loss='categorical_crossentropy',
    metrics=['accuracy']
)

model.summary()

# ═══════════════════════════════════════
# ENTRAÎNEMENT
# ═══════════════════════════════════════
print("\n🚀 Entraînement...")

history = model.fit(
    X_train, y_train,
    validation_data=(X_test, y_test),
    epochs=100,
    batch_size=16,
    callbacks=[
        EarlyStopping(patience=10, restore_best_weights=True, monitor='val_accuracy'),
        ModelCheckpoint(
            filepath=f'{MODELS_DIR}/lstm_model.h5',
            monitor='val_accuracy',
            save_best_only=True,
            verbose=1
        )
    ]
)

# ═══════════════════════════════════════
# ÉVALUATION
# ═══════════════════════════════════════
loss, acc = model.evaluate(X_test, y_test)
print(f"\n{'='*40}")
print(f"✅ LSTM ENTRAÎNÉ !")
print(f"Précision test : {acc:.4f} ({acc*100:.1f}%)")
print(f"{'='*40}")

# Sauvegarder le mapping mots
word_to_index = {mot: i for i, mot in enumerate(MOTS)}
index_to_word = {i: mot for i, mot in enumerate(MOTS)}
with open(f'{MODELS_DIR}/word_indices.json', 'w') as f:
    json.dump(index_to_word, f)

print(f"\n✅ Modèle sauvegardé : {MODELS_DIR}/lstm_model.h5")
print(f"✅ Mapping sauvegardé : {MODELS_DIR}/word_indices.json")