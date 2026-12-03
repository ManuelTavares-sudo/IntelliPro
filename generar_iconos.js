const fs = require('fs');
const path = require('path');

const imgDir = path.join(__dirname, 'public', 'img');
fs.mkdirSync(imgDir, { recursive: true });

const iconos = {
    'laptop_pro.svg': {
        bg1: '#dbeafe', bg2: '#eff6ff',
        svg: `
          <!-- Pantalla -->
          <rect x="82" y="28" width="156" height="96" rx="8" fill="#1e293b"/>
          <rect x="90" y="36" width="140" height="80" rx="4" fill="#2563eb"/>
          <path d="M90 36 L175 36 L130 116 L90 116 Z" fill="#3b82f6" opacity="0.45"/>
          <rect x="104" y="52" width="64" height="8" rx="4" fill="#ffffff" opacity="0.85"/>
          <rect x="104" y="66" width="44" height="6" rx="3" fill="#93c5fd"/>
          <circle cx="160" cy="32" r="1.5" fill="#94a3b8"/>
          <!-- Base aluminio -->
          <path d="M64 124 H256 L248 134 C246 137 242 138 238 138 H82 C78 138 74 137 72 134 Z" fill="#94a3b8"/>
          <rect x="142" y="124" width="36" height="4" rx="2" fill="#64748b"/>
        `
    },
    'mini_pc.svg': {
        bg1: '#e0e7ff', bg2: '#eef2ff',
        svg: `
          <!-- Chasis Mini PC -->
          <rect x="92" y="48" width="136" height="74" rx="14" fill="#1e293b"/>
          <rect x="96" y="52" width="128" height="66" rx="11" fill="#334155"/>
          <!-- Panel frontal -->
          <rect x="104" y="62" width="112" height="46" rx="8" fill="#0f172a"/>
          <!-- Botón encendido con LED -->
          <circle cx="122" cy="85" r="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2.5"/>
          <circle cx="122" cy="85" r="2.5" fill="#38bdf8"/>
          <!-- Puertos USB y Audio -->
          <rect x="144" y="79" width="18" height="12" rx="2" fill="#3b82f6"/>
          <rect x="170" y="79" width="18" height="12" rx="2" fill="#3b82f6"/>
          <rect x="196" y="81" width="10" height="8" rx="4" fill="#94a3b8"/>
          <!-- Patas de goma -->
          <rect x="108" y="122" width="22" height="5" rx="2.5" fill="#475569"/>
          <rect x="190" y="122" width="22" height="5" rx="2.5" fill="#475569"/>
        `
    },
    'ultrabook.svg': {
        bg1: '#e0f2fe', bg2: '#f0f9ff',
        svg: `
          <!-- Pantalla delgada -->
          <rect x="90" y="34" width="140" height="88" rx="7" fill="#334155"/>
          <rect x="96" y="40" width="128" height="76" rx="4" fill="#0284c7"/>
          <circle cx="160" cy="78" r="22" fill="#38bdf8" opacity="0.35"/>
          <circle cx="160" cy="78" r="11" fill="#ffffff" opacity="0.85"/>
          <!-- Base ultradelgada -->
          <rect x="74" y="122" width="172" height="8" rx="4" fill="#cbd5e1"/>
          <rect x="145" y="122" width="30" height="3" rx="1.5" fill="#94a3b8"/>
        `
    },
    'monitor_curvo.svg': {
        bg1: '#ede9fe', bg2: '#f5f3ff',
        svg: `
          <!-- Soporte -->
          <rect x="152" y="114" width="16" height="24" fill="#475569"/>
          <path d="M122 142 L160 132 L198 142" stroke="#334155" stroke-width="6" stroke-linecap="round" fill="none"/>
          <!-- Pantalla Curva -->
          <path d="M76 34 Q160 44 244 34 L244 114 Q160 122 76 114 Z" fill="#1e1b4b"/>
          <path d="M83 41 Q160 50 237 41 L237 107 Q160 114 83 107 Z" fill="#7c3aed"/>
          <path d="M83 41 Q140 48 165 48 L125 109 Q100 108 83 107 Z" fill="#a78bfa" opacity="0.35"/>
        `
    },
    'monitor_ips.svg': {
        bg1: '#f3e8ff', bg2: '#faf5ff',
        svg: `
          <!-- Base rectangular -->
          <rect x="153" y="112" width="14" height="24" fill="#64748b"/>
          <rect x="126" y="134" width="68" height="7" rx="3.5" fill="#334155"/>
          <!-- Marco plano -->
          <rect x="86" y="34" width="148" height="82" rx="6" fill="#1e293b"/>
          <rect x="92" y="40" width="136" height="68" rx="3" fill="#6d28d9"/>
          <!-- Gráfica decorativa en pantalla -->
          <rect x="108" y="76" width="14" height="22" rx="2" fill="#c4b5fd"/>
          <rect x="130" y="64" width="14" height="34" rx="2" fill="#ddd6fe"/>
          <rect x="152" y="54" width="14" height="44" rx="2" fill="#ffffff"/>
          <rect x="174" y="68" width="38" height="8" rx="4" fill="#a78bfa"/>
          <rect x="174" y="82" width="26" height="8" rx="4" fill="#a78bfa"/>
        `
    },
    'teclado_rgb.svg': {
        bg1: '#d1fae5', bg2: '#ecfdf5',
        svg: `
          <!-- Cuerpo del teclado -->
          <rect x="54" y="48" width="212" height="84" rx="10" fill="#1e293b"/>
          <!-- Barra luz RGB inferior -->
          <rect x="64" y="124" width="192" height="4" rx="2" fill="#10b981"/>
          <!-- Fila 1 teclas -->
          <g fill="#475569">
            <rect x="66" y="58" width="16" height="13" rx="2.5"/><rect x="86" y="58" width="16" height="13" rx="2.5"/>
            <rect x="106" y="58" width="16" height="13" rx="2.5"/><rect x="126" y="58" width="16" height="13" rx="2.5"/>
            <rect x="146" y="58" width="16" height="13" rx="2.5"/><rect x="166" y="58" width="16" height="13" rx="2.5"/>
            <rect x="186" y="58" width="16" height="13" rx="2.5"/><rect x="206" y="58" width="16" height="13" rx="2.5"/>
            <rect x="226" y="58" width="28" height="13" rx="2.5" fill="#059669"/>
          </g>
          <!-- Fila 2 teclas -->
          <g fill="#64748b">
            <rect x="66" y="75" width="22" height="13" rx="2.5"/><rect x="92" y="75" width="16" height="13" rx="2.5"/>
            <rect x="112" y="75" width="16" height="13" rx="2.5"/><rect x="132" y="75" width="16" height="13" rx="2.5"/>
            <rect x="152" y="75" width="16" height="13" rx="2.5"/><rect x="172" y="75" width="16" height="13" rx="2.5"/>
            <rect x="192" y="75" width="16" height="13" rx="2.5"/><rect x="212" y="75" width="16" height="13" rx="2.5"/>
            <rect x="232" y="75" width="22" height="13" rx="2.5"/>
          </g>
          <!-- Fila 3 teclas -->
          <g fill="#64748b">
            <rect x="66" y="92" width="26" height="13" rx="2.5"/><rect x="96" y="92" width="16" height="13" rx="2.5"/>
            <rect x="116" y="92" width="16" height="13" rx="2.5"/><rect x="136" y="92" width="16" height="13" rx="2.5"/>
            <rect x="156" y="92" width="16" height="13" rx="2.5"/><rect x="176" y="92" width="16" height="13" rx="2.5"/>
            <rect x="196" y="92" width="16" height="13" rx="2.5"/><rect x="216" y="92" width="38" height="13" rx="2.5" fill="#10b981"/>
          </g>
          <!-- Fila 4 barra espaciadora -->
          <g fill="#475569">
            <rect x="66" y="109" width="20" height="11" rx="2.5"/><rect x="90" y="109" width="20" height="11" rx="2.5"/>
            <rect x="114" y="109" width="84" height="11" rx="2.5" fill="#94a3b8"/>
            <rect x="202" y="109" width="22" height="11" rx="2.5"/><rect x="228" y="109" width="26" height="11" rx="2.5"/>
          </g>
        `
    },
    'mouse_pro.svg': {
        bg1: '#d1fae5', bg2: '#f0fdf4',
        svg: `
          <!-- Cuerpo ergonómico -->
          <rect x="128" y="30" width="64" height="118" rx="32" fill="#1e293b"/>
          <rect x="133" y="35" width="54" height="108" rx="27" fill="#334155"/>
          <!-- División botones superiores -->
          <line x1="133" y1="76" x2="187" y2="76" stroke="#1e293b" stroke-width="3"/>
          <line x1="160" y1="35" x2="160" y2="76" stroke="#1e293b" stroke-width="3"/>
          <!-- Rueda scroll iluminada -->
          <rect x="155" y="46" width="10" height="20" rx="5" fill="#10b981"/>
          <!-- Botón DPI -->
          <circle cx="160" cy="86" r="3.5" fill="#34d399"/>
        `
    },
    'hub_usbc.svg': {
        bg1: '#ccfbf1', bg2: '#f0fdfa',
        svg: `
          <!-- Cable USB-C -->
          <path d="M98 90 H76 C64 90 64 62 78 62 H94" stroke="#334155" stroke-width="6" fill="none" stroke-linecap="round"/>
          <rect x="90" y="55" width="18" height="14" rx="3" fill="#0d9488"/>
          <!-- Cuerpo aluminio Hub -->
          <rect x="98" y="68" width="154" height="44" rx="10" fill="#475569"/>
          <rect x="102" y="72" width="146" height="36" rx="8" fill="#94a3b8"/>
          <!-- Puertos -->
          <rect x="116" y="83" width="24" height="14" rx="2" fill="#0f172a"/>
          <rect x="150" y="83" width="22" height="14" rx="2" fill="#0f172a"/>
          <rect x="182" y="83" width="22" height="14" rx="2" fill="#0f172a"/>
          <rect x="214" y="85" width="18" height="10" rx="5" fill="#0d9488"/>
        `
    },
    'audifonos_anc.svg': {
        bg1: '#fce7f3', bg2: '#fdf2f8',
        svg: `
          <!-- Ondas ANC -->
          <path d="M92 78 Q80 96 92 114" stroke="#db2777" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.5"/>
          <path d="M228 78 Q240 96 228 114" stroke="#db2777" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.5"/>
          <!-- Diadema -->
          <path d="M110 92 V76 C110 46 210 46 210 76 V92" stroke="#1e293b" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M126 54 Q160 44 194 54" stroke="#db2777" stroke-width="5" fill="none" stroke-linecap="round"/>
          <!-- Copas Over-Ear -->
          <rect x="98" y="82" width="24" height="50" rx="12" fill="#db2777"/>
          <rect x="116" y="86" width="10" height="42" rx="5" fill="#1e293b"/>
          <rect x="198" y="82" width="24" height="50" rx="12" fill="#db2777"/>
          <rect x="194" y="86" width="10" height="42" rx="5" fill="#1e293b"/>
        `
    },
    'microfono_usb.svg': {
        bg1: '#ffe4e6', bg2: '#fff1f2',
        svg: `
          <!-- Base y soporte -->
          <rect x="132" y="136" width="56" height="8" rx="4" fill="#1e293b"/>
          <rect x="156" y="114" width="8" height="24" fill="#475569"/>
          <path d="M134 86 V96 C134 112 186 112 186 96 V86" stroke="#334155" stroke-width="5" fill="none" stroke-linecap="round"/>
          <!-- Cápsula micrófono -->
          <rect x="142" y="34" width="36" height="68" rx="18" fill="#1e293b"/>
          <path d="M142 66 H178 V84 C178 94 170 102 160 102 C150 102 142 94 142 84 Z" fill="#e11d48"/>
          <!-- Rejilla -->
          <line x1="148" y1="46" x2="172" y2="46" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="146" y1="54" x2="174" y2="54" stroke="#64748b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="160" cy="80" r="4" fill="#ffffff"/>
        `
    },
    'router_wifi6.svg': {
        bg1: '#fef3c7', bg2: '#fffbeb',
        svg: `
          <!-- Antenas -->
          <rect x="102" y="42" width="7" height="54" rx="3.5" fill="#1e293b"/>
          <rect x="138" y="36" width="7" height="60" rx="3.5" fill="#1e293b"/>
          <rect x="175" y="36" width="7" height="60" rx="3.5" fill="#1e293b"/>
          <rect x="211" y="42" width="7" height="54" rx="3.5" fill="#1e293b"/>
          <!-- Señal Wi-Fi -->
          <path d="M148 28 Q160 20 172 28" stroke="#d97706" stroke-width="3" fill="none" stroke-linecap="round"/>
          <!-- Cuerpo del Router -->
          <rect x="80" y="92" width="160" height="34" rx="10" fill="#1e293b"/>
          <rect x="80" y="106" width="160" height="6" fill="#d97706"/>
          <!-- LEDs indicadores -->
          <circle cx="104" cy="118" r="3" fill="#10b981"/>
          <circle cx="118" cy="118" r="3" fill="#10b981"/>
          <circle cx="132" cy="118" r="3" fill="#f59e0b"/>
          <circle cx="146" cy="118" r="3" fill="#10b981"/>
        `
    },
    'ssd_nvme.svg': {
        bg1: '#ffedd5', bg2: '#fff7ed',
        svg: `
          <!-- Placa PCB M.2 -->
          <rect x="74" y="64" width="176" height="52" rx="5" fill="#1e293b"/>
          <!-- Pines dorados interfaz M-Key -->
          <rect x="64" y="70" width="12" height="12" rx="1.5" fill="#f59e0b"/>
          <rect x="64" y="88" width="12" height="22" rx="1.5" fill="#f59e0b"/>
          <!-- Muesca tornillo derecha -->
          <circle cx="246" cy="90" r="5" fill="#ffedd5"/>
          <!-- Chips Controlador y Memoria NAND -->
          <rect x="92" y="76" width="26" height="28" rx="3" fill="#ea580c"/>
          <rect x="130" y="73" width="44" height="34" rx="3" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
          <rect x="184" y="73" width="44" height="34" rx="3" fill="#334155" stroke="#64748b" stroke-width="1.5"/>
        `
    }
};

for (const [archivo, config] of Object.entries(iconos)) {
    const contenido = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="320" height="180">
  <defs>
    <linearGradient id="g_${archivo.replace('.', '_')}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${config.bg1}"/>
      <stop offset="100%" stop-color="${config.bg2}"/>
    </linearGradient>
  </defs>
  <rect width="320" height="180" fill="url(#g_${archivo.replace('.', '_')})"/>
  ${config.svg}
</svg>`;
    fs.writeFileSync(path.join(imgDir, archivo), contenido.trim(), 'utf8');
}

console.log('12 iconos vectoriales personalizados actualizados en public/img/');