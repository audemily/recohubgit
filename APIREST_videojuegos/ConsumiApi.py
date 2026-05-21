import requests

# Apunta al nuevo API Gateway (NGINX en puerto 80)
# Cambia a http://<IP-servidor> cuando uses el servidor del maestro
BASE_URL = "http://localhost"

def mostrar_menu():
    print("\n" + "="*35)
    print("   MENU API VIDEOJUEGOS - GameStore")
    print("="*35)
    print("1. Ver todos los videojuegos (GET)")
    print("2. Buscar un videojuego (GET)")
    print("3. Agregar nuevo videojuego (POST)")
    print("4. Actualizar videojuego (PUT)")
    print("5. Eliminar videojuego (DELETE)")
    print("6. Salir")
    return input("\nSelecciona una opción: ")

def consumir_api():
    while True:
        opcion = mostrar_menu()

        if opcion == "1":
            # GET ALL
            resp = requests.get(f"{BASE_URL}/api/videojuegos")
            juegos = resp.json()
            print(f"\n--- Inventario ({len(juegos)} juegos) ---")
            for j in juegos:
                print(f"  [{j['clave']}] {j['nombre']} - ${j.get('precio', 0):.2f} - {j['estatus']}")

        elif opcion == "2":
            # GET ONE
            clave = input("Clave del juego: ")
            resp = requests.get(f"{BASE_URL}/api/videojuegos/{clave}")
            if resp.status_code == 200:
                j = resp.json()
                print(f"\n  Clave:      {j['clave']}")
                print(f"  Nombre:     {j['nombre']}")
                print(f"  Género:     {j.get('genero', '—')}")
                print(f"  Plataforma: {j.get('plataforma', '—')}")
                print(f"  Año:        {j.get('anio', '—')}")
                print(f"  Precio:     ${j.get('precio', 0):.2f}")
                print(f"  Estatus:    {j.get('estatus', '—')}")
            else:
                print("\nError:", resp.json().get("error"))

        elif opcion == "3":
            # POST
            print("\n--- Nuevo Registro ---")
            datos = {
                "clave":      input("Clave (ej. 006): "),
                "nombre":     input("Nombre: "),
                "genero":     input("Género: "),
                "plataforma": input("Plataforma: "),
                "anio":       int(input("Año: ")),
                "precio":     float(input("Precio (ej. 49.99): ")),
                "estatus":    input("Estatus (Disponible/Agotado): ")
            }
            resp = requests.post(f"{BASE_URL}/api/videojuegos", json=datos)
            if resp.status_code == 201:
                print(f"\n✅ {resp.json()['mensaje']}")
            else:
                print(f"\n❌ Error: {resp.json().get('error')}")

        elif opcion == "4":
            # PUT
            clave = input("Clave del juego a editar: ")
            print("(Deja vacío para no cambiar el valor)")
            datos = {}
            nombre   = input("Nuevo nombre: ")
            genero   = input("Nuevo género: ")
            precio   = input("Nuevo precio: ")
            estatus  = input("Nuevo estatus: ")
            if nombre:  datos["nombre"]  = nombre
            if genero:  datos["genero"]  = genero
            if precio:  datos["precio"]  = float(precio)
            if estatus: datos["estatus"] = estatus
            resp = requests.put(f"{BASE_URL}/api/videojuegos/{clave}", json=datos)
            if resp.status_code == 200:
                print(f"\n✅ {resp.json()['mensaje']}")
            else:
                print(f"\n❌ Error: {resp.json().get('error')}")

        elif opcion == "5":
            # DELETE
            clave = input("Clave del juego a eliminar: ")
            resp = requests.delete(f"{BASE_URL}/api/videojuegos/{clave}")
            if resp.status_code == 200:
                print(f"\n✅ {resp.json()['mensaje']}")
            else:
                print(f"\n❌ Error: {resp.json().get('error')}")

        elif opcion == "6":
            print("\n¡Hasta luego!")
            break
        else:
            print("\nOpción no válida. Elige entre 1 y 6.")

if __name__ == "__main__":
    try:
        consumir_api()
    except KeyboardInterrupt:
        print("\n\nSaliendo...")
    except Exception as e:
        print(f"\n❌ Error de conexión: {e}")
        print("¿Están corriendo los contenedores Docker? Ejecuta: docker-compose up -d")
