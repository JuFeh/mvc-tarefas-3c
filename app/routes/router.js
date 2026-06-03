const express = require("express");
const router = express.Router();

const tarefasController = require("../controllers/tarefasController");

router.get("/", tarefasController.listar);

router.get("/cadastro", tarefasController.telaCadastro);

router.get("/alterar", tarefasController.telaAlterar);

router.post(
    "/cadastro",
    tarefasController.regrasValidacao,
    tarefasController.salvar
);

router.get("/iniciar", tarefasController.iniciarTarefa);

router.get("/excluir", tarefasController.excluir);

module.exports = router;