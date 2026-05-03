from flask import Flask, render_template
from flask_socketio import SocketIO, send

app = Flask(__name__)
app.config['SECRET_KEY'] = 'secret!'
socketio = SocketIO(app)

@app.route('/')
def home():
    return render_template('chat.html')

@socketio.on('message')
def handle_message(msg):
    print("Message:", msg)
    send(msg, broadcast=True)  # send to everyone

if __name__ == '__main__':
    socketio.run(app, debug=True)
