#!/bin/bash
# Pasa Birracha al reloj Samsung por Wi-Fi. La compu y el reloj deben estar en la misma red.
command -v adb >/dev/null || { echo "Falta un programa (adb). Ubuntu le va a pedir su contraseña para instalarlo."; sudo apt install -y adb || exit 1; }
cd "$(mktemp -d)" || exit 1
echo "Bajando Birracha para reloj..."
curl -fsSLO https://rbmsolutionscr.com/birracha/Birracha-reloj.apk || { echo "No se pudo bajar. Revise el internet."; exit 1; }
echo; echo "En el reloj: Opciones de desarrollador > Depuración inalámbrica > Vincular dispositivo nuevo."
read -rp "Escriba la IP y puerto que salen AHÍ (ejemplo 192.168.0.20:37123): " A
read -rp "Escriba el código de 6 números: " C
adb pair "$A" "$C" || { echo "No se vinculó. Vuelva a correr esto con un código nuevo."; exit 1; }
echo; echo "Ahora devuélvase una pantalla en el reloj. En Depuración inalámbrica sale otra IP con OTRO puerto."
read -rp "Escriba esa IP y puerto: " B
adb connect "$B"
adb -s "$B" install -r Birracha-reloj.apk && echo && echo "Listo. Busque Birracha en las apps del reloj." || echo "No se instaló. Mándele a Claude lo que salió arriba."
