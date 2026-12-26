from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_mail import Mail, Message
from datetime import datetime, timedelta
from functools import wraps
import random
import secrets
import string
import os

from config import settings

app = Flask(__name__)
CORS(app, origins=settings.CORS_ORIGINS)

app.config['SQLALCHEMY_DATABASE_URI'] = settings.DATABASE_URL
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = settings.JWT_SECRET_KEY
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

app.config['MAIL_SERVER'] = settings.MAIL_SERVER
app.config['MAIL_PORT'] = settings.MAIL_PORT
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = settings.MAIL_USERNAME
app.config['MAIL_PASSWORD'] = settings.MAIL_PASSWORD
app.config['MAIL_DEFAULT_SENDER'] = settings.MAIL_USERNAME

db = SQLAlchemy(app)
bcrypt = Bcrypt(app)
jwt = JWTManager(app)
mail = Mail(app)

reset_codes = {}

def current_user_id() -> int:
    """Identifiant de l'utilisateur du token (stocké en str, comme l'exige la norme JWT)."""
    return int(get_jwt_identity())

# MODELES

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    total_signs = db.Column(db.Integer, default=0)
    quiz_score = db.Column(db.Integer, default=0)
    streak = db.Column(db.Integer, default=0)
    last_activity = db.Column(db.DateTime, default=datetime.utcnow)
    level = db.Column(db.String(20), default='Débutant')

class QuizResult(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    score = db.Column(db.Integer, nullable=False)
    total = db.Column(db.Integer, nullable=False)
    date = db.Column(db.DateTime, default=datetime.utcnow)
    category = db.Column(db.String(50), default='général')

class DailyChallenge(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    letter = db.Column(db.String(5), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    date = db.Column(db.String(20), nullable=False)

# AUTH

@app.route('/api/register', methods=['POST'])
def register():
    try:
        data = request.get_json()
        username = data.get('username', '').strip()
        email = data.get('email', '').strip()
        password = data.get('password', '')

        if not username or not email or not password:
            return jsonify({'success': False, 'message': 'Tous les champs sont requis'}), 400
        if len(password) < 6:
            return jsonify({'success': False, 'message': 'Mot de passe trop court (min 6 caractères)'}), 400
        if User.query.filter_by(email=email).first():
            return jsonify({'success': False, 'message': 'Email déjà utilisé'}), 400
        if User.query.filter_by(username=username).first():
            return jsonify({'success': False, 'message': 'Nom d\'utilisateur déjà pris'}), 400

        hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
        user = User(username=username, email=email, password=hashed_pw)
        db.session.add(user)
        db.session.commit()

        token = create_access_token(identity=str(user.id))
        return jsonify({
            'success': True,
            'token': token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'level': user.level,
                'total_signs': user.total_signs,
                'quiz_score': user.quiz_score,
                'streak': user.streak
            }
        }), 201

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        email = data.get('email', '').strip()
        password = data.get('password', '')

        user = User.query.filter_by(email=email).first()
        if not user or not bcrypt.check_password_hash(user.password, password):
            return jsonify({'success': False, 'message': 'Email ou mot de passe incorrect'}), 401

        today = datetime.utcnow().date()
        last = user.last_activity.date() if user.last_activity else None
        if last == today - timedelta(days=1):
            user.streak += 1
        elif last != today:
            user.streak = 1
        user.last_activity = datetime.utcnow()
        db.session.commit()

        token = create_access_token(identity=str(user.id))
        return jsonify({
            'success': True,
            'token': token,
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'level': user.level,
                'total_signs': user.total_signs,
                'quiz_score': user.quiz_score,
                'streak': user.streak
            }
        })

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = current_user_id()
    user = User.query.get(user_id)
    if not user:
        return jsonify({'success': False, 'message': 'Utilisateur non trouvé'}), 404
    return jsonify({
        'success': True,
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'level': user.level,
            'total_signs': user.total_signs,
            'quiz_score': user.quiz_score,
            'streak': user.streak,
            'created_at': user.created_at.strftime('%d/%m/%Y')
        }
    })

@app.route('/api/quiz/save', methods=['POST'])
@jwt_required()
def save_quiz():
    try:
        user_id = current_user_id()
        data = request.get_json()
        score = data.get('score', 0)
        total = data.get('total', 10)
        category = data.get('category', 'général')

        result = QuizResult(user_id=user_id, score=score, total=total, category=category)
        db.session.add(result)

        user = User.query.get(user_id)
        user.quiz_score += score
        if user.quiz_score >= 100 and user.level == 'Débutant':
            user.level = 'Intermédiaire'
        elif user.quiz_score >= 300 and user.level == 'Intermédiaire':
            user.level = 'Avancé'
        elif user.quiz_score >= 600:
            user.level = 'Expert'

        db.session.commit()
        return jsonify({'success': True, 'new_score': user.quiz_score, 'level': user.level})

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/signs/add', methods=['POST'])
@jwt_required()
def add_signs():
    try:
        user_id = current_user_id()
        data = request.get_json()
        count = data.get('count', 1)
        user = User.query.get(user_id)
        user.total_signs += count
        db.session.commit()
        return jsonify({'success': True, 'total_signs': user.total_signs})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/leaderboard', methods=['GET'])
def leaderboard():
    users = User.query.order_by(User.quiz_score.desc()).limit(10).all()
    board = []
    for i, u in enumerate(users):
        board.append({
            'rank': i + 1,
            'username': u.username,
            'level': u.level,
            'quiz_score': u.quiz_score,
            'total_signs': u.total_signs,
            'streak': u.streak
        })
    return jsonify({'success': True, 'leaderboard': board})

@app.route('/api/daily-challenge', methods=['GET'])
@jwt_required()
def daily_challenge():
    user_id = current_user_id()
    today = datetime.utcnow().strftime('%Y-%m-%d')
    letters = list('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    random.seed(today)
    letter = random.choice(letters)
    existing = DailyChallenge.query.filter_by(user_id=user_id, date=today).first()
    if not existing:
        challenge = DailyChallenge(user_id=user_id, letter=letter, date=today)
        db.session.add(challenge)
        db.session.commit()
        existing = challenge
    return jsonify({
        'success': True,
        'letter': letter,
        'completed': existing.completed,
        'date': today
    })

@app.route('/api/daily-challenge/complete', methods=['POST'])
@jwt_required()
def complete_challenge():
    user_id = current_user_id()
    today = datetime.utcnow().strftime('%Y-%m-%d')
    challenge = DailyChallenge.query.filter_by(user_id=user_id, date=today).first()
    if challenge and not challenge.completed:
        challenge.completed = True
        user = User.query.get(user_id)
        user.quiz_score += 10
        db.session.commit()
        return jsonify({'success': True, 'message': 'Défi complété ! +10 points'})
    return jsonify({'success': False, 'message': 'Déjà complété ou non trouvé'})

@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'service': 'SignVoice Auth'})

# MOT DE PASSE OUBLIÉ

@app.route('/api/forgot-password', methods=['POST'])
def forgot_password():
    try:
        data = request.get_json()
        email = data.get('email', '').strip()

        user = User.query.filter_by(email=email).first()
        if not user:
            return jsonify({'success': False, 'message': 'Aucun compte avec cet email'}), 404

        code = ''.join(secrets.choice(string.digits) for _ in range(6))
        reset_codes[email] = {
            'code': code,
            'expires': datetime.utcnow() + timedelta(minutes=10),
            'username': user.username
        }

        msg = Message(
            subject='SignVoice — Code de vérification',
            recipients=[email]
        )
        msg.html = f"""
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #1e3a5f, #2563eb); padding: 30px; text-align: center; border-radius: 12px 12px 0 0;">
                <h1 style="color: white; margin: 0; font-size: 28px;">SV</h1>
                <h2 style="color: white; margin: 8px 0 0;">SignVoice</h2>
            </div>
            <div style="background: #f8fafc; padding: 32px; border-radius: 0 0 12px 12px;">
                <h3 style="color: #0f172a;">Bonjour {user.username} !</h3>
                <p style="color: #64748b;">Votre code de réinitialisation est :</p>
                <div style="background: white; border: 2px solid #2563eb; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0;">
                    <span style="font-size: 36px; font-weight: 800; color: #1e3a5f; letter-spacing: 8px;">{code}</span>
                </div>
                <p style="color: #94a3b8; font-size: 13px;">Ce code expire dans <strong>10 minutes</strong>.</p>
                <p style="color: #94a3b8; font-size: 13px;">Si vous n'avez pas demandé ce code, ignorez cet email.</p>
            </div>
        </div>
        """
        mail.send(msg)
        return jsonify({'success': True, 'message': f'Code envoyé à {email}'})

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/verify-reset-code', methods=['POST'])
def verify_reset_code():
    try:
        data = request.get_json()
        email = data.get('email', '').strip()
        code = data.get('code', '').strip()

        if email not in reset_codes:
            return jsonify({'success': False, 'message': 'Aucune demande trouvée'}), 400

        stored = reset_codes[email]
        if datetime.utcnow() > stored['expires']:
            del reset_codes[email]
            return jsonify({'success': False, 'message': 'Code expiré'}), 400

        if stored['code'] != code:
            return jsonify({'success': False, 'message': 'Code incorrect'}), 400

        return jsonify({'success': True, 'message': 'Code correct !'})

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

@app.route('/api/reset-password', methods=['POST'])
def reset_password_route():
    try:
        data = request.get_json()
        email = data.get('email', '').strip()
        code = data.get('code', '').strip()
        new_password = data.get('password', '')

        if email not in reset_codes:
            return jsonify({'success': False, 'message': 'Session expirée'}), 400

        stored = reset_codes[email]
        if stored['code'] != code:
            return jsonify({'success': False, 'message': 'Code incorrect'}), 400

        if len(new_password) < 6:
            return jsonify({'success': False, 'message': 'Mot de passe trop court'}), 400

        user = User.query.filter_by(email=email).first()
        user.password = bcrypt.generate_password_hash(new_password).decode('utf-8')
        db.session.commit()
        del reset_codes[email]

        return jsonify({'success': True, 'message': 'Mot de passe réinitialisé !'})

    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# ADMIN

def admin_required(fn):
    """Autorise uniquement les comptes dont l'email figure dans ADMIN_EMAILS."""
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user = User.query.get(current_user_id())
        if not user or user.email.lower() not in settings.ADMIN_EMAILS:
            return jsonify({'success': False, 'message': 'Accès refusé'}), 403
        return fn(*args, **kwargs)
    return wrapper

@app.route('/api/admin/users', methods=['GET'])
@admin_required
def admin_get_users():
    users = User.query.order_by(User.created_at.desc()).all()
    return jsonify({
        'success': True,
        'users': [{
            'id': u.id,
            'username': u.username,
            'email': u.email,
            'level': u.level,
            'quiz_score': u.quiz_score,
            'total_signs': u.total_signs,
            'streak': u.streak,
            'created_at': u.created_at.strftime('%d/%m/%Y')
        } for u in users]
    })

@app.route('/api/admin/stats', methods=['GET'])
@admin_required
def admin_stats():
    total_users = User.query.count()
    total_quizzes = QuizResult.query.count()
    today = datetime.utcnow().date()
    active_today = User.query.filter(
        db.func.date(User.last_activity) == today
    ).count()
    experts = User.query.filter_by(level='Expert').count()
    return jsonify({
        'success': True,
        'stats': {
            'total_users': total_users,
            'total_quizzes': total_quizzes,
            'active_today': active_today,
            'experts': experts
        }
    })

@app.route('/api/admin/users/<int:user_id>', methods=['DELETE'])
@admin_required
def admin_delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'success': False, 'message': 'Utilisateur non trouvé'}), 404
    QuizResult.query.filter_by(user_id=user_id).delete()
    DailyChallenge.query.filter_by(user_id=user_id).delete()
    db.session.delete(user)
    db.session.commit()
    return jsonify({'success': True, 'message': 'Utilisateur supprimé'})

@app.route('/api/admin/users/<int:user_id>/reset-password', methods=['POST'])
@admin_required
def admin_reset_password(user_id):
    data = request.get_json()
    new_password = data.get('password', '')
    if len(new_password) < 6:
        return jsonify({'success': False, 'message': 'Mot de passe trop court'}), 400
    user = User.query.get(user_id)
    if not user:
        return jsonify({'success': False, 'message': 'Utilisateur non trouvé'}), 404
    user.password = bcrypt.generate_password_hash(new_password).decode('utf-8')
    db.session.commit()
    return jsonify({'success': True, 'message': f'Mot de passe de {user.username} réinitialisé !'})

# LANCEMENT

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        print("Base de données créée !")
    print(f"Auth server sur http://localhost:{settings.AUTH_PORT}")
    app.run(debug=settings.DEBUG, host=settings.HOST, port=settings.AUTH_PORT)