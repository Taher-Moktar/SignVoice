from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
from PIL import Image
import json, io, base64, os
import tensorflow as tf
import mediapipe as mp
import urllib.request
from mediapipe.tasks import python
from mediapipe.tasks.python import vision

app = Flask(__name__)
CORS(app)

# ═══════════════════════════════════════
# CHARGEMENT MODELE TFLITE
# ═══════════════════════════════════════
print("Chargement du modele TFLite...")
interpreter = tf.lite.Interpreter(
    model_path='C:/sign_language_project/models/best_model_final.tflite'
)
interpreter.allocate_tensors()
input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

with open('C:/sign_language_project/models/class_indices.json', 'r') as f:
    class_indices = json.load(f)

print(f"Modele charge — {len(class_indices)} classes")

# ═══════════════════════════════════════
# CHARGEMENT MEDIAPIPE
# ═══════════════════════════════════════
print("Chargement MediaPipe...")
model_path = 'C:/sign_language_project/hand_landmarker.task'
if not os.path.exists(model_path):
    print("Telechargement modele MediaPipe...")
    urllib.request.urlretrieve(
        'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        model_path
    )
    print("MediaPipe telecharge!")

BaseOptions = mp.tasks.BaseOptions
HandLandmarker = mp.tasks.vision.HandLandmarker
HandLandmarkerOptions = mp.tasks.vision.HandLandmarkerOptions
VisionRunningMode = mp.tasks.vision.RunningMode

options = HandLandmarkerOptions(
    base_options=BaseOptions(model_asset_path=model_path),
    running_mode=VisionRunningMode.IMAGE,
    num_hands=1
)
hands_detector = HandLandmarker.create_from_options(options)
print(f"Pret — {len(class_indices)} classes")

# ═══════════════════════════════════════
# FONCTIONS
# ═══════════════════════════════════════
def predict_image(img_array):
    interpreter.set_tensor(input_details[0]['index'], img_array)
    interpreter.invoke()
    output = interpreter.get_tensor(output_details[0]['index'])
    return output[0]

def crop_hand(image_pil):
    img_rgb = np.array(image_pil)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)
    result = hands_detector.detect(mp_image)
    if result.hand_landmarks:
        h, w = img_rgb.shape[:2]
        lm = result.hand_landmarks[0]
        xs = [p.x * w for p in lm]
        ys = [p.y * h for p in lm]
        x_min = max(0, int(min(xs)) - 40)
        x_max = min(w, int(max(xs)) + 40)
        y_min = max(0, int(min(ys)) - 40)
        y_max = min(h, int(max(ys)) + 40)
        hand_crop = img_rgb[y_min:y_max, x_min:x_max]
        if hand_crop.size > 0:
            return Image.fromarray(hand_crop), True
    return image_pil, False

# ═══════════════════════════════════════
# ENDPOINTS
# ═══════════════════════════════════════
@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'classes': len(class_indices),
        'model': 'EfficientNetB0 98.44%'
    })

@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        image_data = data['image']
        if ',' in image_data:
            image_data = image_data.split(',')[1]

        image_bytes = base64.b64decode(image_data)
        image = Image.open(io.BytesIO(image_bytes))
        image = image.convert('RGB')

        # Rogner la main avec MediaPipe
        image, hand_found = crop_hand(image)

        # Redimensionner
        image = image.resize((224, 224))
        img_array = np.array(image).astype(np.float32)

        # Pretraitement EfficientNet — CRUCIAL
        img_array = tf.keras.applications.efficientnet.preprocess_input(img_array)
        img_array = np.expand_dims(img_array, axis=0)

        # Prediction
        predictions = predict_image(img_array)
        predicted_index = str(np.argmax(predictions))
        confidence = float(np.max(predictions))
        predicted_class = class_indices[predicted_index]

        # Top 3
        top3_indices = np.argsort(predictions)[-3:][::-1]
        top3 = [
            {
                'letter': class_indices[str(i)],
                'confidence': float(predictions[i])
            }
            for i in top3_indices
        ]

        return jsonify({
            'success': True,
            'prediction': predicted_class,
            'confidence': confidence,
            'top3': top3,
            'hand_detected': hand_found
        })

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# ═══════════════════════════════════════
# LANCEMENT
# ═══════════════════════════════════════
if __name__ == '__main__':
    print("Flask sur http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)