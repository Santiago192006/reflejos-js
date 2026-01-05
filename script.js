var inicio = new Date().getTime(); /*Alcance global Guarda el tiempo actual en milisegundos 
(desde 1970). Se usa para calcular cuánto tarda el usuario en reaccionar.*/

    function obtener_color_aleatorio() { /*Se define la funcion. Esta función no recibe parámetros y 
    devolverá un color aleatorio en formato hexadecimal, como #3FA1C2.*/

        var letters = '0123456789ABCDEF'.split(''); //Crea un array de caracteres hexadecimales:
        //'0123456789ABCDEF' es una cadena de 16 caracteres válidos para formar un color hexadecimal.
        //.split('') convierte esa cadena en un array:

        var color = '#'; /* Inicializa la variable color con el carácter #, que es cómo inician todos 
        los colores hexadecimales en CSS.*/

        for (var i = 0; i < 6; i++) { //Comienza un bucle que se repite 6 veces (porque los colores hexadecimales 
        // tienen 6 dígitos luego del #).

            color += letters[Math.round(Math.random()*15)]; //En cada vuelta del bucle:
            //Math.random()*15 genera un número aleatorio entre 0 y 15.
            //Math.round(...) redondea ese número al entero más cercano (entre 0 y 15).
            //letters[...] selecciona un carácter de ese índice.
            //Se concatena ese carácter al color.  Al final del bucle, habrás generado algo como:#3A9F2C
        }
        return color; // Devuelve el color hexadecimal generado como resultado de la función.
    }

    function aparecer_Forma() { /*Declara una función llamada aparecer_Forma, que se encarga de mostrar 
    una figura aleatoria con color, forma, posición y tamaño.*/

        var top = Math.random()*400;/* Genera posiciones aleatorias: distancia desde el borde superior. 
        Math.random()*400 devuelve un número entre 0 y 400, lo que posiciona la figura aleatoriamente en un 
        /área de 400x400 píxeles.*/
        var left = Math.random()*400;/* Genera posiciones aleatorias: distancia desde el borde izquierdo
        Math.random()*400 devuelve un número entre 0 y 400, lo que posiciona la figura aleatoriamente en un 
        área de 400x400 píxeles.*/

        var width = (Math.random()*200)+100; /*Genera un tamaño aleatorio para la figura:
        De 100 a 300 píxeles (porque se suma 100 al valor aleatorio entre 0 y 200).*/
        var Coloar_Aleatorio = obtener_color_aleatorio(); /* Llama a la función anterior para obtener un color 
        hexadecimal aleatorio y lo guarda en la variable Coloar_Aleatorio.*/

        if (Math.random()>0.5) { //Decide la forma de la figura:
            document.getElementById("forma").style.borderRadius = "50%"; //Si el número aleatorio es mayor a 0.5 → círculo (50%).
        }
        else {
            document.getElementById("forma").style.borderRadius = "0%"; //Si no → cuadrado (0%).
        }

        document.getElementById("forma").style.display = "block"; // Muestra el div con id="forma", que antes estaba oculto.
        document.getElementById("forma").style.top = top; //Posiciona la figura en la página usando los valores aleatorios top y left.
        document.getElementById("forma").style.left = left; //Posiciona la figura en la página usando los valores aleatorios top y left.
        document.getElementById("forma").style.width = width; // Ajusta el tamaño de la figura
        document.getElementById("forma").style.height = width; //  Ajusta el tamaño de la figura
        document.getElementById("forma").style.backgroundColor = Coloar_Aleatorio; //Aplica el color aleatorio de fondo a la figura.

        inicio = new Date().getTime(); //Registra el momento en que apareció la figura para luego calcular cuánto tardó el usuario en hacer clic.
    }

    function aparecer_Forma_despues_de_retraso(){ //Espera entre 0 y 2 segundos antes de llamar a aparecer_Forma().
        setTimeout(aparecer_Forma, Math.random()*2000); /*setTimeout(función, milisegundos) retrasa la ejecución.
        /Math.random()*2000 genera un valor entre 0 y 2000 milisegundos (2 segundos).*/
    }

    document.getElementById("forma").onclick = function () { //Define qué pasa cuando haces clic en la figura:
        document.getElementById("forma").style.display = "none"; //Oculta la figura después del clic.
        var fin = new Date().getTime(); // Guarda el tiempo en que hiciste clic.
        var Diferencia = (fin - inicio)/1000; /*Calcula cuántos segundos pasaron desde que apareció la figura hasta que hiciste clic.
        (fin - inicio) da milisegundos, al dividir entre 1000 lo convertimos a segundos.*/
        document.getElementById("Tiempo_de_reaccion").innerHTML = + Diferencia + "s"; //Muestra el tiempo de reacción dentro del <span id="Tiempo_de_reaccion">.
        aparecer_Forma_despues_de_retraso (); //Después del clic, espera un nuevo retraso aleatorio y vuelve a mostrar una figura.
    }