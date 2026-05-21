from flask import Flask, request, jsonify
from flasgger import Swagger
import sqlite3

app = Flask(__name__)
swagger = Swagger(app)

def get_db_connection():
    conn = sqlite3.connect("videojuegos.db")
    conn.row_factory = sqlite3.Row
    return conn

def fila_a_dict(juego):
    keys = juego.keys()
    return {
        "clave":      juego["clave"],
        "nombre":     juego["nombre"],
        "genero":     juego["genero"],
        "plataforma": juego["plataforma"],
        "anio":       juego["anio"],
        "estatus":    juego["estatus"],
        "imagen":     juego["imagen"] if "imagen" in keys else None
    }

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS videojuegos (
        clave TEXT PRIMARY KEY,
        nombre TEXT NOT NULL,
        genero TEXT,
        plataforma TEXT,
        anio INTEGER,
        estatus TEXT,
        imagen TEXT
    )
    """)

    # Agregar columna imagen si no existe
    try:
        cursor.execute("ALTER TABLE videojuegos ADD COLUMN imagen TEXT")
        conn.commit()
    except:
        pass

    cursor.execute("SELECT COUNT(*) FROM videojuegos")
    count = cursor.fetchone()[0]

    if count == 0:
        juegos_iniciales = [
            ("001", "The Legend of Zelda: Breath of the Wild", "Aventura",       "Nintendo Switch",       2017, "Disponible", "https://upload.wikimedia.org/wikipedia/en/c/c6/The_Legend_of_Zelda_Breath_of_the_Wild.jpg"),
            ("002", "God of War (2018)",                       "Aventura",       "PS4, PS5",              2018, "Disponible", "https://upload.wikimedia.org/wikipedia/en/a/a7/God_of_War_4_cover.jpg"),
            ("005", "Resident Evil 4 Remake",                  "Survival Horror","PS5",                   2023, "Disponible", "https://upload.wikimedia.org/wikipedia/en/1/1b/Resident_Evil_4_remake_cover_art.jpg"),
            ("006", "The Witcher 3: Wild Hunt",                "RPG",            "PC, PS4, Xbox One",     2015, "Disponible", "https://upload.wikimedia.org/wikipedia/en/0/0c/Witcher_3_cover_art.jpg"),
            ("007", "Red Dead Redemption 2",                   "Aventura",       "PC, PS4, Xbox One",     2018, "Disponible", "https://upload.wikimedia.org/wikipedia/en/b/b6/Red_Dead_Redemption_2.jpg"),
            ("008", "Elden Ring",                              "RPG",            "PC, PS5, Xbox Series",  2022, "Disponible", "https://upload.wikimedia.org/wikipedia/en/b/b9/Elden_Ring_Box_art.jpg"),
            ("009", "Grand Theft Auto V",                      "Acción",         "PC, PS4, PS5, Xbox",    2013, "Disponible", "https://upload.wikimedia.org/wikipedia/en/a/a5/GTA_V.png"),
            ("010", "Minecraft",                               "Sandbox",        "PC, Mobile, Consolas",  2011, "Disponible", "https://upload.wikimedia.org/wikipedia/en/5/51/Minecraft_cover.png"),
            ("011", "Cyberpunk 2077",                          "RPG",            "PC, PS5, Xbox Series",  2020, "Disponible", "https://upload.wikimedia.org/wikipedia/en/9/9d/Cyberpunk_2077_box_art.jpg"),
            ("012", "Halo Infinite",                           "FPS",            "PC, Xbox Series",       2021, "Disponible", "https://upload.wikimedia.org/wikipedia/en/e/e5/Halo_Infinite_cover_art.png"),
            ("013", "Spider-Man 2",                            "Acción",         "PS5",                   2023, "Disponible", "https://upload.wikimedia.org/wikipedia/en/9/9e/Marvel%27s_Spider-Man_2_cover_art.jpg"),
            ("014", "FIFA 24",                                 "Deportes",       "PC, PS5, Xbox Series",  2023, "Disponible", "https://upload.wikimedia.org/wikipedia/en/6/63/EA_Sports_FC_24_cover.jpg"),
            ("015", "Hollow Knight",                           "Metroidvania",   "PC, Switch, PS4",       2017, "Disponible", "https://upload.wikimedia.org/wikipedia/en/b/b9/Hollow_Knight_cover_art.jpg"),
        ]
        cursor.executemany("""
            INSERT INTO videojuegos (clave, nombre, genero, plataforma, anio, estatus, imagen)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, juegos_iniciales)
        conn.commit()

    conn.close()

init_db()

@app.route('/videojuegos', methods=['GET'])
def obtener_videojuegos():
    """
    Obtener la lista de todos los videojuegos
    ---
    responses:
      200:
        description: Lista de videojuegos
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM videojuegos")
    juegos = cursor.fetchall()
    conn.close()
    return jsonify([fila_a_dict(j) for j in juegos])

@app.route('/videojuego/<clave>', methods=['GET'])
def obtener_videojuego(clave):
    """
    Obtener un videojuego por clave
    ---
    parameters:
      - name: clave
        in: path
        type: string
        required: true
    responses:
      200:
        description: Videojuego encontrado
      404:
        description: No encontrado
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM videojuegos WHERE clave = ?", (clave,))
    juego = cursor.fetchone()
    conn.close()
    if juego:
        return jsonify(fila_a_dict(juego))
    return jsonify({"error": "Videojuego no encontrado"}), 404

@app.route('/videojuegos', methods=['POST'])
def agregar_videojuego():
    """
    Agregar un nuevo videojuego
    ---
    parameters:
      - name: body
        in: body
        required: true
        schema:
          id: Juego
          required:
            - clave
            - nombre
          properties:
            clave:      { type: string }
            nombre:     { type: string }
            genero:     { type: string }
            plataforma: { type: string }
            anio:       { type: integer }
            estatus:    { type: string }
            imagen:     { type: string }
    responses:
      201:
        description: Videojuego creado
      400:
        description: Error de validación
    """
    datos = request.get_json()
    if not datos:
        return jsonify({"error": "Debes enviar un JSON"}), 400

    clave      = datos.get("clave")
    nombre     = datos.get("nombre")
    genero     = datos.get("genero")
    plataforma = datos.get("plataforma")
    anio       = datos.get("anio")
    estatus    = datos.get("estatus")
    imagen     = datos.get("imagen")

    if not clave or not nombre:
        return jsonify({"error": "La clave y el nombre son obligatorios"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM videojuegos WHERE clave = ?", (clave,))
    if cursor.fetchone():
        conn.close()
        return jsonify({"error": "La clave ya existe"}), 400

    cursor.execute("""
        INSERT INTO videojuegos (clave, nombre, genero, plataforma, anio, estatus, imagen)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (clave, nombre, genero, plataforma, anio, estatus, imagen))
    conn.commit()
    conn.close()
    return jsonify({"mensaje": "Videojuego agregado", "videojuego": datos}), 201

@app.route('/videojuego/<clave>', methods=['PUT'])
def actualizar_videojuego(clave):
    """
    Actualizar un videojuego existente
    ---
    parameters:
      - name: clave
        in: path
        type: string
        required: true
      - name: body
        in: body
        required: true
        schema:
          id: JuegoActualizar
          properties:
            nombre:     { type: string }
            genero:     { type: string }
            plataforma: { type: string }
            anio:       { type: integer }
            estatus:    { type: string }
            imagen:     { type: string }
    responses:
      200:
        description: Actualizado correctamente
      404:
        description: No encontrado
    """
    datos = request.get_json()
    if not datos:
        return jsonify({"error": "Debes enviar un JSON"}), 400

    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM videojuegos WHERE clave = ?", (clave,))
    juego = cursor.fetchone()
    if not juego:
        conn.close()
        return jsonify({"error": "Videojuego no encontrado"}), 404

    nombre     = datos.get("nombre",     juego["nombre"])
    genero     = datos.get("genero",     juego["genero"])
    plataforma = datos.get("plataforma", juego["plataforma"])
    anio       = datos.get("anio",       juego["anio"])
    estatus    = datos.get("estatus",    juego["estatus"])
    imagen     = datos.get("imagen",     juego["imagen"] if "imagen" in juego.keys() else None)

    cursor.execute("""
        UPDATE videojuegos
        SET nombre=?, genero=?, plataforma=?, anio=?, estatus=?, imagen=?
        WHERE clave=?
    """, (nombre, genero, plataforma, anio, estatus, imagen, clave))
    conn.commit()
    conn.close()
    return jsonify({"mensaje": "Videojuego actualizado"})

@app.route('/videojuego/<clave>', methods=['DELETE'])
def eliminar_videojuego(clave):
    """
    Eliminar un videojuego
    ---
    parameters:
      - name: clave
        in: path
        type: string
        required: true
    responses:
      200:
        description: Eliminado correctamente
      404:
        description: No encontrado
    """
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT titulo FROM videojuegos WHERE clave = ?", (clave,))
    if not cursor.fetchone():
        conn.close()
        return jsonify({"error": "No encontrado"}), 404
    cursor.execute("DELETE FROM videojuegos WHERE clave = ?", (clave,))
    conn.commit()
    conn.close()
    return jsonify({"mensaje": "Eliminado correctamente", "clave": clave})

if __name__ == '__main__':
    app.run(host='0.0.0.0', debug=True, port=5000)