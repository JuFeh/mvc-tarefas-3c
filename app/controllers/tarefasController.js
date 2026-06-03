const { tarefasModel } = require("../models/tarefasModel");
const moment = require("moment");
moment.locale("pt-br");

const { body, validationResult } = require("express-validator");

const tarefasController = {

    regrasValidacao: [
        body("tarefa")
            .trim()
            .notEmpty()
            .withMessage("Informe uma tarefa!")
            .isLength({ min: 5, max: 45 })
            .withMessage("A tarefa deve ter entre 5 e 45 caracteres!"),

        body("prazo")
            .isISO8601()
            .withMessage("Insira uma data válida!"),

        body("situacao")
            .isNumeric()
            .withMessage("A situação precisa ser um número!")
    ],

    listar: async (req, res) => {
        res.locals.moment = moment;

        try {

            const linhas = await tarefasModel.findAll();

            res.render("pages/index", {
                linhasTabela: linhas
            });

        } catch (erro) {

            console.log(erro);
            res.status(500).send("Erro ao listar tarefas");
        }
    },

    telaCadastro: (req, res) => {

        res.locals.moment = moment;

        res.render("pages/cadastro", {
            tituloAba: "Cadastro de tarefa",
            tituloPagina: "Nova Tarefa",
            tarefa: {
                id_tarefa: 0,
                nome_tarefa: "",
                prazo_tarefa: "",
                situacao_tarefa: 1
            }
        });
    },

    telaAlterar: async (req, res) => {

        res.locals.moment = moment;

        const id = req.query.id;

        try {

            const tarefa = await tarefasModel.findById(id);

            res.render("pages/cadastro", {
                tituloAba: "Edição de tarefa",
                tituloPagina: "Alterar Tarefa",
                tarefa: tarefa[0]
            });

        } catch (erro) {

            console.log(erro);
            res.status(500).send("Erro ao buscar tarefa");
        }
    },

    salvar: async (req, res) => {

        const erros = validationResult(req);

        if (!erros.isEmpty()) {

            return res.render("pages/cadastro", {
                tituloAba: "Cadastro de tarefa",
                tituloPagina: "Nova Tarefa",
                erros: erros.array(),
                moment: moment,
                tarefa: {
                    id_tarefa: req.body.id || 0,
                    nome_tarefa: req.body.tarefa || "",
                    prazo_tarefa: req.body.prazo || "",
                    situacao_tarefa: req.body.situacao || 1
                }
            });
        }

        const objJson = {
            id: req.body.id,
            nome: req.body.tarefa,
            prazo: req.body.prazo,
            situacao: req.body.situacao
        };

        try {

            if (objJson.id == 0) {
                await tarefasModel.create(objJson);
            } else {
                await tarefasModel.update(objJson);
            }

            res.redirect("/");

        } catch (erro) {

            console.log(erro);
            res.status(500).send("Erro ao salvar tarefa");
        }
    },

    iniciarTarefa: async (req, res) => {

        const { id } = req.query;

        try {

            await tarefasModel.situacaoTarefa(2, id);

        } catch (erro) {

            console.log(erro);

            return res.json({
                erro: "Falha ao acessar dados"
            });
        }

        const urlChamadora = req.get("Referrer") || "/";

        res.redirect(urlChamadora);
    },

    excluir: async (req, res) => {

        const { id } = req.query;

        try {

            await tarefasModel.deleteLogico(id);

            res.redirect("/");

        } catch (erro) {

            console.log(erro);

            res.status(500).send("Erro ao excluir tarefa");
        }
    }
};

module.exports = tarefasController;