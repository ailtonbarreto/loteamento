const btnEntrar = document.getElementById("btnEntrar");
const spinner = document.getElementById('spinner');
const msg = document.getElementById('msg');

spinner.style.display = 'none';

btnEntrar.onclick = async (event) => {
  event.preventDefault();

  const user = document.getElementById('nome').value.trim();
  const password = document.getElementById('senha').value;

  spinner.style.display = 'flex';

  try {
    await AppData.ready;
    const usuario = AppData.authenticate(user, password);

    if (usuario) {
      localStorage.setItem('nome', usuario.email);
      sessionStorage.setItem('logon', 'ok');
      sessionStorage.setItem("usuarioTipo", usuario.tipo);
      sessionStorage.setItem("usuarioId", usuario.id);

      window.location.href = "./home/home.html";
    } else {
      spinner.style.display = 'none';
      msg.style.display = 'block';
      msg.textContent = "Usuário ou senha incorretos";
    }

  } catch (error) {
    console.error("Erro ao carregar os dados locais:", error);
    spinner.style.display = 'none';
    msg.style.display = 'block';
    msg.textContent = "Não foi possível carregar os dados. Abra o projeto por um servidor local.";
  }
};
