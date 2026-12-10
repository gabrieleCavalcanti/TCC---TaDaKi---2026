import { Router } from "express";
import { PessoaController } from "../controllers/pessoa.controller";
import { AuthMiddleware } from "../middleware/AuthMiddleware";
import uploadImage from "../config/post.multer";

const pessoaRoutes = Router();
const pessoaController = new PessoaController();
const authMiddleware = new AuthMiddleware();

pessoaRoutes.get(
  "/pessoas",
  authMiddleware.authenticate,
  pessoaController.selecionaTodos,
);

pessoaRoutes.post("/pessoas", pessoaController.criar);

pessoaRoutes.patch(
  "/pessoas",
  authMiddleware.authenticate,
  pessoaController.editar,
);

// FOTO DE PERFIL
pessoaRoutes.put(
  "/pessoas/fotoPerfil",
  authMiddleware.authenticate,
  uploadImage,
  pessoaController.atualizarFotoPerfil,
);

pessoaRoutes.patch(
    '/pessoas/avatar',
    authMiddleware.authenticate,
    pessoaController.atualizarAvatarPadrao
);

export default pessoaRoutes;
