/* ============================================
   REFLEJOS — Script v2.0
   Santiago Cárdenas · Proyecto JavaScript
   ============================================ */

// ---- Estado del juego ----
var inicio = 0;
var jugando = false;
var mejorTiempo = Infinity;
var clicks = 0;       // clicks totales
var clicks_nivel = 0;  // clicks acumulados en el nivel actual
var nivel  = 1;
var figuras_activas   = [];
var timeouts_aparicion = [];
var TIEMPO_LIMITE = 3000;

// ---- Config por nivel ----
function config_nivel(n) {
    return {
        figuras:   Math.min(n, 5),
        delay_min: Math.max(200,  800 - (n - 1) * 120),
        delay_max: Math.max(600, 2000 - (n - 1) * 250),
    };
}

// ---- Colores neón ----
var coloresNeon = [
    '#00f5ff','#ff2d78','#39ff14',
    '#ffe600','#bf00ff','#ff6600',
    '#00ffaa','#ff007f',
];

// ---- Referencias DOM ----
var btnInicio      = document.getElementById('btn-inicio');
var pantallaInicio = document.getElementById('pantalla-inicio');
var gameArea       = document.getElementById('game-area');
var spanTiempo     = document.getElementById('Tiempo_de_reaccion');
var spanMejor      = document.getElementById('mejor_tiempo');
var spanClicks     = document.getElementById('contador');
var spanNivel      = document.getElementById('nivel');

// ---- Botón iniciar ----
btnInicio.addEventListener('click', function () {
    pantallaInicio.style.display = 'none';
    iniciar_juego();
});

// ---- Iniciar / Reiniciar ----
function iniciar_juego() {
    limpiar_todo();
    clicks = 0; clicks_nivel = 0; nivel = 1; mejorTiempo = Infinity;
    jugando = true;
    spanClicks.textContent = '0';
    spanTiempo.textContent = '—';
    spanMejor.textContent  = '—';
    spanNivel.textContent  = '1';
    programar_nivel();
}

// ---- Limpiar timers y figuras ----
function limpiar_todo() {
    jugando = false;
    timeouts_aparicion.forEach(clearTimeout);
    timeouts_aparicion = [];
    figuras_activas.forEach(function (o) { clearTimeout(o.timer); });
    figuras_activas = [];
    gameArea.querySelectorAll('.figura').forEach(function (f) { f.remove(); });
}

function limpiar_figuras_activas() {
    timeouts_aparicion.forEach(clearTimeout);
    timeouts_aparicion = [];
    figuras_activas.forEach(function (o) {
        clearTimeout(o.timer);
        if (o.el.parentNode) o.el.remove();
    });
    figuras_activas = [];
}

// ---- Programar figuras del nivel ----
function programar_nivel() {
    if (!jugando) return;
    var cfg = config_nivel(nivel);
    for (var i = 0; i < cfg.figuras; i++) {
        var delay = cfg.delay_min + Math.random() * (cfg.delay_max - cfg.delay_min);
        var t = setTimeout(aparecer_Forma, delay + i * 180);
        timeouts_aparicion.push(t);
    }
}

// ---- Área jugable ----
function get_area_jugable() {
    var hudH = document.querySelector('.hud').offsetHeight || 58;
    var m = 16;
    return {
        areaW: window.innerWidth - m * 2,
        areaH: window.innerHeight - hudH - m * 2,
        offsetX: m,
        offsetY: hudH + m
    };
}

// ---- Crear figura ----
function aparecer_Forma() {
    if (!jugando) return;

    var tamano = Math.floor(Math.random() * 70) + 55;
    var area   = get_area_jugable();
    var left   = area.offsetX + Math.random() * Math.max(area.areaW - tamano, 0);
    var top    = area.offsetY + Math.random() * Math.max(area.areaH - tamano, 0);
    var color  = coloresNeon[Math.floor(Math.random() * coloresNeon.length)];
    var esCirculo = Math.random() > 0.5;
    var br = esCirculo ? '50%' : '12px';

    var el = document.createElement('div');
    el.className = 'figura forma-animada';
    el.style.cssText = [
        'position:absolute',
        'width:'  + tamano + 'px',
        'height:' + tamano + 'px',
        'left:'   + left   + 'px',
        'top:'    + top    + 'px',
        'background-color:' + color,
        'border-radius:' + br,
        'cursor:crosshair',
        'box-shadow:0 0 25px ' + color + ',0 0 50px ' + color + '80,inset 0 0 20px rgba(255,255,255,0.15)',
        'display:block',
        'overflow:hidden',
    ].join(';');

    // Barra cuenta regresiva
    var barra = document.createElement('div');
    barra.style.cssText = [
        'position:absolute',
        'bottom:0;left:0',
        'height:5px;width:100%',
        'border-radius:0 0 ' + br + ' ' + br,
        'background:rgba(255,255,255,0.9)',
        'transform-origin:left',
        'animation:barra-vaciar ' + TIEMPO_LIMITE + 'ms linear forwards',
    ].join(';');
    el.appendChild(barra);

    gameArea.appendChild(el);

    var tiempoAparecer = new Date().getTime();

    // Timer de pérdida
    var idTimer = setTimeout(function () {
        if (!jugando || !el.parentNode) return;
        el.classList.add('figura-expira');
        setTimeout(function () { game_over(); }, 420);
    }, TIEMPO_LIMITE);

    var obj = { el: el, timer: idTimer };
    figuras_activas.push(obj);

    // Click en figura
    el.addEventListener('click', function (e) {
        if (!jugando) return;
        e.stopPropagation();
        clearTimeout(idTimer);
        figuras_activas = figuras_activas.filter(function (o) { return o.el !== el; });

        var fin = new Date().getTime();
        var dif = ((fin - tiempoAparecer) / 1000).toFixed(3);

        mostrar_click_fx(e.clientX, e.clientY);
        el.classList.add('figura-click');
        setTimeout(function () { if (el.parentNode) el.remove(); }, 250);

        clicks++;
        clicks_nivel++;
        spanClicks.textContent = clicks;
        spanTiempo.textContent = dif + 's';

        if (parseFloat(dif) < mejorTiempo) {
            mejorTiempo = parseFloat(dif);
            spanMejor.textContent = dif + 's';
            if (clicks > 1) mostrar_toast('¡Nuevo récord! 🏆');
        } else {
            var msg = clasificar_tiempo(parseFloat(dif));
            if (msg) mostrar_toast(msg);
        }

        // Meta del nivel: nivel × 10 clicks
        var meta = nivel * 10;
        if (clicks_nivel >= meta) {
            clicks_nivel = 0;
            nivel++;
            spanNivel.textContent = nivel;
            mostrar_level_up(nivel);
            limpiar_figuras_activas();
            setTimeout(programar_nivel, 700);
        } else {
            // Reponer UNA figura para mantener siempre N figuras en pantalla
            var cfg = config_nivel(nivel);
            var delay = cfg.delay_min + Math.random() * (cfg.delay_max - cfg.delay_min);
            var t = setTimeout(aparecer_Forma, delay);
            timeouts_aparicion.push(t);
        }
    });
}

// ---- Game Over ----
function game_over() {
    limpiar_todo();

    // Flash rojo
    var flash = document.createElement('div');
    flash.id = 'flash-gameover';
    document.body.appendChild(flash);
    setTimeout(function () { flash.remove(); }, 700);

    var titulo    = pantallaInicio.querySelector('.titulo-glitch');
    var subtitulo = pantallaInicio.querySelector('.subtitulo');
    var btn       = pantallaInicio.querySelector('.btn-start');

    titulo.textContent = 'PERDISTE';
    titulo.setAttribute('data-text', 'PERDISTE');
    titulo.style.cssText = 'color:#ff2d78;text-shadow:0 0 20px #ff2d78,0 0 40px #ff2d78';

    subtitulo.innerHTML =
        '⏱ No hiciste click a tiempo<br>' +
        '<span style="color:#00f5ff">Clicks: ' + clicks + '</span>' +
        ' &nbsp;·&nbsp; ' +
        '<span style="color:#39ff14">Nivel: ' + nivel + '</span>' +
        (mejorTiempo < Infinity
            ? '<br><span style="color:#ffe600">Mejor reacción: ' + mejorTiempo.toFixed(3) + 's</span>'
            : '');

    btn.textContent = 'REINTENTAR';
    btn.style.background  = '#ff2d78';
    btn.style.boxShadow   = '0 0 20px #ff2d78,0 0 40px rgba(255,45,120,0.4)';

    pantallaInicio.style.display = 'flex';

    // Resetear handler del botón
    var nuevoBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(nuevoBtn, btn);
    nuevoBtn.addEventListener('click', function () {
        titulo.textContent = 'REFLEJOS';
        titulo.setAttribute('data-text', 'REFLEJOS');
        titulo.style.cssText = '';
        subtitulo.innerHTML = 'Haz click en las figuras tan rápido como puedes';
        nuevoBtn.textContent = 'INICIAR';
        nuevoBtn.style.background = '';
        nuevoBtn.style.boxShadow  = '';
        pantallaInicio.style.display = 'none';
        iniciar_juego();
    });
}

// ---- Feedback de tiempo ----
function clasificar_tiempo(t) {
    if (t < 0.2)  return '⚡ INCREÍBLE — ' + (t*1000).toFixed(0) + 'ms';
    if (t < 0.35) return '🔥 Muy rápido!';
    if (t < 0.5)  return '✅ Bien!';
    if (t > 1.5)  return '😴 Lento...';
    return null;
}

// ---- Banner Level Up ----
function mostrar_level_up(n) {
    var el = document.createElement('div');
    el.className = 'level-up-banner';
    el.innerHTML = 'NIVEL <span>' + n + '</span>';
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 1400);
}

// ---- Efecto click ----
function mostrar_click_fx(x, y) {
    var fx = document.getElementById('click-fx');
    fx.style.left = x + 'px';
    fx.style.top  = y + 'px';
    fx.classList.remove('pop');
    void fx.offsetWidth;
    fx.classList.add('pop');
}

// ---- Toast ----
var toastTimeout = null;
function mostrar_toast(msg) {
    var t = document.getElementById('toast');
    if (!t) {
        t = document.createElement('div');
        t.id = 'toast'; t.className = 'toast';
        document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () { t.classList.remove('show'); }, 1400);
}

// ---- Canvas partículas ----
(function () {
    var canvas = document.getElementById('bg-canvas');
    var ctx    = canvas.getContext('2d');
    var pts    = [];

    function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
    function nuevo() {
        return {
            x: Math.random()*canvas.width, y: Math.random()*canvas.height,
            vx:(Math.random()-.5)*.4, vy:(Math.random()-.5)*.4,
            r: Math.random()*1.5+.5,
            color:['#00f5ff','#ff2d78','#39ff14','#bf00ff'][Math.floor(Math.random()*4)],
            alpha:Math.random()*.5+.2
        };
    }
    function init() { resize(); pts=[]; for(var i=0;i<55;i++) pts.push(nuevo()); }
    function draw() {
        ctx.clearRect(0,0,canvas.width,canvas.height);
        for(var i=0;i<pts.length;i++) for(var j=i+1;j<pts.length;j++){
            var dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.sqrt(dx*dx+dy*dy);
            if(d<120){ ctx.beginPath(); ctx.strokeStyle='rgba(0,245,255,'+(0.08*(1-d/120))+')'; ctx.lineWidth=.5; ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke(); }
        }
        pts.forEach(function(p){
            ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
            ctx.fillStyle=p.color; ctx.globalAlpha=p.alpha; ctx.shadowBlur=6; ctx.shadowColor=p.color; ctx.fill();
            ctx.globalAlpha=1; ctx.shadowBlur=0;
            p.x+=p.vx; p.y+=p.vy;
            if(p.x<0||p.x>canvas.width) p.vx*=-1;
            if(p.y<0||p.y>canvas.height) p.vy*=-1;
        });
        requestAnimationFrame(draw);
    }
    window.addEventListener('resize', resize);
    init(); draw();
})();