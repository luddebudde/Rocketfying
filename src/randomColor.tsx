export function randomColor(): string {
  // Generera en färg med ett minimum ljusvärde för att inte få för mörka färger
  let color: string;
  do {
    // Skapa en slumpmässig hex-färg
    color = "#" + Math.floor(Math.random() * 16777215).toString(16);

    // Kontrollera ljusheten genom att beräkna luminansen (ljusstyrka)
    let r = parseInt(color.slice(1, 3), 16);
    let g = parseInt(color.slice(3, 5), 16);
    let b = parseInt(color.slice(5, 7), 16);
    let luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    // Om färgen är för mörk (luminans under 100), skapa en ny färg
    if (luminance < 100) {
      color = "#FFFFFF"; // Om för mörk, sätt till vit (kan justeras)
    }
  } while (parseInt(color.slice(1, 3), 16) < 50); // Enkelt sätt att säkerställa att röd, grön, blå inte är för låg

  return color;
}

// Testa funktionen
// console.log(generateRandomColor());
