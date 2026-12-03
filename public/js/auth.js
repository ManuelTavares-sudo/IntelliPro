function llenarAcceso(correo, password) {
    document.getElementById('correo').value = correo;
    document.getElementById('password').value = password;
}

document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const correo = document.getElementById('correo').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorBox = document.getElementById('loginError');
    errorBox.style.display = 'none';

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ correo, password })
        });

        const data = await res.json();

        if (!res.ok || !data.ok) {
            errorBox.textContent = data.mensaje || 'Credenciales incorrectas.';
            errorBox.style.display = 'block';
            return;
        }

        sessionStorage.setItem('intelipro_user', JSON.stringify(data.usuario));

        if (data.usuario.rol === 'cliente') {
            window.location.href = 'tienda.html';
        } else {
            window.location.href = 'dashboard.html';
        }
    } catch (error) {
        errorBox.textContent = 'Error de conexión con el servidor.';
        errorBox.style.display = 'block';
    }
});