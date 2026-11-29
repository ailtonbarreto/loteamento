window.addEventListener("DOMContentLoaded", () => {

    const spinner = document.getElementById('spinner');

    const popupCadastro = document.getElementById('popup_cadastro');
    const popupAlert = document.querySelector('.popup_alert');

    const sucess_img = document.getElementById('sucess_img');

    const closeAlert = document.getElementById('close_sucess');

    const popupAlertTitle = document.getElementById('popup_title');
    const iconIndicator = document.getElementById('icon_indicator');


    // -------------------------------------------------------------
    // FUNCOES AUXILIARES

    function showPopup(popup) {
        popup.style.display = "flex";
    }

    function hidePopup(popup) {
        popup.style.display = "none";
    }

    function showAlert(icon, color, message) {
        iconIndicator.innerHTML = icon;
        iconIndicator.style.color = color;
        popupAlertTitle.innerHTML = message;
        showPopup(popupAlert);
    }

    function resetForm(id) {
        document.getElementById(id).reset();
    }

    function formatarMoeda(valor) {
        if (!valor) return "R$ 0,00";

        return new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(Number(valor));
    }

    const corretorSelect = document.getElementById("id_corretor");
    AppData.ready.then(() => {
        AppData.getBrokers()
            .filter(corretor => String(corretor.status) === "1")
            .forEach(corretor => {
                const option = document.createElement("option");
                option.value = corretor.id;
                option.textContent = corretor.nome_completo;
                corretorSelect.appendChild(option);
            });
    }).catch(erro => {
        console.error("Erro ao carregar corretores:", erro);
        showAlert("close", "red", "Não foi possível carregar a lista de corretores.");
    });

    // -------------------------------------------------------------
    // ABRIR / FECHAR POPUP

    closeAlert.addEventListener("click", () => {
        hidePopup(popupAlert);
    });

    // -------------------------------------------------------------
    // CADASTRAR CLIENTE

    document.getElementById("formCadastro").addEventListener("submit", async function (e) {
        e.preventDefault();

        spinner.style.display = 'flex';

        const dados = {
            nome: nome.value,
            cpf: cpf.value,
            data_nasc: data_nasc.value,
            sexo: sexo.value,
            estado_civil: estado_civil.value,
            email: email.value,
            telefone: telefone.value,
            logradouro: endereco.value,
            numero: numero.value,
            complemento: complemento.value,
            bairro: bairro.value,
            cidade: cidade.value,
            uf: estado.value,
            cep: cep.value,
            profissao: profissao.value,
            renda: renda.value,
            id_corretor: id_corretor.value
        };

        try {
            await AppData.ready;
            AppData.createClient(dados);
            spinner.style.display = 'none';
            sucess_img.style.display = 'flex';
            popupCadastro.style.display = 'none';
        } catch (erro) {
            console.error(erro);
            spinner.style.display = 'none';
            showAlert("close", "red", erro.message || "Não foi possível cadastrar o cliente.");
        }
    });

});
