-- MySQL dump 10.13  Distrib 8.0.43, for Win64 (x86_64)
--
-- Host: 10.87.169.63    Database: tadaki
-- ------------------------------------------------------
-- Server version	8.0.43

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `areaatuacao`
--

DROP TABLE IF EXISTS `areaatuacao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `areaatuacao` (
  `id_area_atuacao` int NOT NULL AUTO_INCREMENT,
  `descricao` varchar(100) NOT NULL,
  PRIMARY KEY (`id_area_atuacao`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `areaatuacao`
--

LOCK TABLES `areaatuacao` WRITE;
/*!40000 ALTER TABLE `areaatuacao` DISABLE KEYS */;
INSERT INTO `areaatuacao` VALUES (1,'Educação'),(2,'Marketing'),(3,'Tecnologia'),(4,'Alimentícia'),(5,'Moda'),(6,'Comercial'),(7,'Estetica'),(8,'Pets');
/*!40000 ALTER TABLE `areaatuacao` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `avaliacao`
--

DROP TABLE IF EXISTS `avaliacao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `avaliacao` (
  `id_avaliacao` int NOT NULL AUTO_INCREMENT,
  `data` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `comentario` varchar(100) DEFAULT NULL,
  `titulo` varchar(25) DEFAULT NULL,
  `anonimo` tinyint DEFAULT '0',
  `csat` enum('1','2','3','4','5') NOT NULL,
  `id_cliente` int NOT NULL,
  `id_organizacao` int NOT NULL,
  PRIMARY KEY (`id_avaliacao`),
  KEY `fk_Avaliacao_Pessoas1_idx` (`id_cliente`),
  KEY `fk_Avaliacao_Pessoas2_idx` (`id_organizacao`),
  CONSTRAINT `fk_Avaliacao_Pessoas1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`),
  CONSTRAINT `fk_Avaliacao_Pessoas2` FOREIGN KEY (`id_organizacao`) REFERENCES `organizacao` (`id_organizacao`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avaliacao`
--

LOCK TABLES `avaliacao` WRITE;
/*!40000 ALTER TABLE `avaliacao` DISABLE KEYS */;
INSERT INTO `avaliacao` VALUES (1,'2026-10-19 11:53:46','Tive uma excelente experiência!','Ótimo Ensino!',0,'5',1,1),(2,'2026-10-19 12:01:22','Recomendo Todos os Cursos!','Ótimo!',1,'5',2,1),(3,'2026-10-20 13:42:10','Muito bom o atendimento, parabéns!','Atendimento excelênte',1,'4',2,2),(4,'2026-10-21 11:15:27','Adorei a experiência! Produtos deliciosos, ót','Atendimento maravilhoso!',1,'5',2,2),(5,'2026-10-21 13:19:43','Comprei um headset gamer e adorei! Excelente','Produtos incríveis e ótim',1,'5',2,2);
/*!40000 ALTER TABLE `avaliacao` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categorias`
--

DROP TABLE IF EXISTS `categorias`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categorias` (
  `id_categoria` int NOT NULL AUTO_INCREMENT,
  `descricao` varchar(100) NOT NULL,
  PRIMARY KEY (`id_categoria`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categorias`
--

LOCK TABLES `categorias` WRITE;
/*!40000 ALTER TABLE `categorias` DISABLE KEYS */;
INSERT INTO `categorias` VALUES (1,'Alimentação'),(2,'Artesanato'),(3,'Beleza e Estética'),(4,'Moda e Acessórios'),(5,'Saúde e Bem-estar'),(6,'Tecnologia e Informática'),(7,'Manutenção e Reparos'),(8,'Construção e Reforma'),(9,'Casa e Decoração'),(10,'Educação e Cursos'),(11,'Serviços Automotivos'),(12,'Animais de Estimação'),(13,'Eventos e Festas'),(14,'Esporte e Lazer'),(15,'Limpeza e Conservação'),(16,'Outros');
/*!40000 ALTER TABLE `categorias` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clientes`
--

DROP TABLE IF EXISTS `clientes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clientes` (
  `id_cliente` int NOT NULL AUTO_INCREMENT,
  `data_nascimento` date NOT NULL,
  `id_pessoa` int NOT NULL,
  PRIMARY KEY (`id_cliente`),
  KEY `fk_Clientes_Pessoas` (`id_pessoa`),
  CONSTRAINT `fk_Clientes_Pessoas` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clientes`
--

LOCK TABLES `clientes` WRITE;
/*!40000 ALTER TABLE `clientes` DISABLE KEYS */;
INSERT INTO `clientes` VALUES (1,'2005-05-15',3),(2,'2008-07-08',4),(4,'2000-02-17',6),(5,'2004-12-23',10),(6,'1995-03-07',11),(7,'2026-04-22',12),(8,'1984-08-15',13),(9,'1980-01-04',14),(10,'2026-09-30',16),(11,'2000-05-01',17);
/*!40000 ALTER TABLE `clientes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `contatos`
--

DROP TABLE IF EXISTS `contatos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contatos` (
  `id_contato` int NOT NULL AUTO_INCREMENT,
  `telefone` char(11) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `id_pessoa` int NOT NULL,
  `principal` tinyint NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_contato`),
  KEY `fk_Contatos_Pessoas1` (`id_pessoa`),
  CONSTRAINT `fk_Contatos_Pessoas1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contatos`
--

LOCK TABLES `contatos` WRITE;
/*!40000 ALTER TABLE `contatos` DISABLE KEYS */;
INSERT INTO `contatos` VALUES (1,'19999996523','senai@senaisp.br',1,0),(2,'19655265614','nessa@gmail.com',2,0),(3,'19999655478','isa@gmail.com',3,1),(4,'19999777478','helen@gmail.com',4,1),(5,NULL,'isa5@gmail.com',3,1),(6,NULL,'manu@senai.br',6,0),(7,'11987654321','paoeafeto@exemplo.com',7,0),(8,'11987651001','belaessencia@exemplo.com',8,0),(9,'11987651002','mundodepatas@exemplo.com',9,0),(10,NULL,'ana.clara@exemplo.com',10,0),(11,NULL,'lucas.costa@exemplo.com',11,0),(12,NULL,'mariana.oliveira@exemplo.com',12,0),(13,NULL,'pedro.almeida@exemplo.com',13,0),(14,NULL,'beatriz.lima@exemplo.com',14,0),(15,NULL,'helenandradee0807@gmail.com',4,1),(16,'19595652333','srleao@gmail.com',15,0),(17,NULL,'helenteste@gmail.com',2,1),(18,NULL,'edddd@ss.sr',16,0),(19,NULL,'jeff@gmail.com',17,0);
/*!40000 ALTER TABLE `contatos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enderecos`
--

DROP TABLE IF EXISTS `enderecos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enderecos` (
  `id_endereco` int NOT NULL AUTO_INCREMENT,
  `rua` varchar(150) NOT NULL,
  `numero` varchar(20) NOT NULL,
  `bairro` varchar(50) NOT NULL,
  `municipio` varchar(50) NOT NULL,
  `cep` char(8) NOT NULL,
  `uf` char(2) NOT NULL,
  `id_pessoa` int NOT NULL,
  PRIMARY KEY (`id_endereco`),
  KEY `fk_Enderecos_Pessoas1` (`id_pessoa`),
  CONSTRAINT `fk_Enderecos_Pessoas1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enderecos`
--

LOCK TABLES `enderecos` WRITE;
/*!40000 ALTER TABLE `enderecos` DISABLE KEYS */;
INSERT INTO `enderecos` VALUES (1,'Rua Pedro Pereira dos Santos','382','Jardim Campos Verdes','Hortolândia','13186130','SP',2),(2,'Avenida Rebouças','3965','Centro','Sumaré','13170023','SP',1),(3,'Avenida Sete de Setembro','358','Centro','Sumaré','13170036','SP',7),(4,'Rua Anielo Piconi','555','Parque Residencial Francisco Lopes Iglesia','Nova Odessa','13385518','SP',8),(5,'Rua Vanderley Willis Klava','349','Jardim Campos Verdes','Nova Odessa','13385740','SP',9),(6,'Rua Pedro Barbosa de Souza','569','Vila Real Continuação','Hortolândia','13183169','SP',15),(7,'Rua Pedro Barbosa de Souza','140','Vila Real Continuação','Hortolândia','13183169','SP',2);
/*!40000 ALTER TABLE `enderecos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `favoritos`
--

DROP TABLE IF EXISTS `favoritos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `favoritos` (
  `id_favorito` int NOT NULL AUTO_INCREMENT,
  `id_cliente` int NOT NULL,
  `id_organizacao` int NOT NULL,
  `data_favoritado` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_favorito`),
  KEY `fk_Favoritos_Pessoas1_idx` (`id_cliente`),
  KEY `fk_Favoritos_Pessoas2_idx` (`id_organizacao`),
  CONSTRAINT `fk_Favoritos_Pessoas1` FOREIGN KEY (`id_cliente`) REFERENCES `clientes` (`id_cliente`),
  CONSTRAINT `fk_Favoritos_Pessoas2` FOREIGN KEY (`id_organizacao`) REFERENCES `organizacao` (`id_organizacao`)
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `favoritos`
--

LOCK TABLES `favoritos` WRITE;
/*!40000 ALTER TABLE `favoritos` DISABLE KEYS */;
INSERT INTO `favoritos` VALUES (16,1,1,'2026-10-20 11:02:18'),(18,2,3,'2026-10-21 07:49:50'),(19,2,5,'2026-10-21 07:49:52'),(22,2,1,'2026-10-21 11:03:59'),(23,2,4,'2026-10-21 11:04:01'),(24,2,6,'2026-10-21 11:04:02'),(27,2,2,'2026-10-21 11:06:53'),(28,1,6,'2026-11-10 10:24:46'),(29,1,2,'2026-12-02 08:42:22');
/*!40000 ALTER TABLE `favoritos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `data` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `Posts_id_post` int NOT NULL,
  `Pessoas_id_pessoa` int NOT NULL,
  PRIMARY KEY (`Posts_id_post`,`Pessoas_id_pessoa`),
  KEY `fk_Likes_Pessoas1` (`Pessoas_id_pessoa`),
  CONSTRAINT `fk_Likes_Pessoas1` FOREIGN KEY (`Pessoas_id_pessoa`) REFERENCES `pessoas` (`id_pessoa`),
  CONSTRAINT `fk_Likes_Posts1` FOREIGN KEY (`Posts_id_post`) REFERENCES `posts` (`id_post`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES ('2026-10-19 11:52:10',1,3),('2026-10-20 14:10:31',1,11),('2026-12-01 13:51:35',2,2),('2026-10-20 14:10:30',2,11),('2026-10-20 14:10:13',3,10),('2026-10-19 12:28:43',4,1),('2026-10-19 11:52:08',4,3),('2026-10-20 11:54:33',4,4),('2026-10-20 14:10:12',4,10),('2026-12-04 11:23:42',5,2),('2026-10-21 11:14:36',5,4),('2026-10-20 14:10:09',5,10),('2026-10-20 14:10:28',5,11),('2026-10-21 13:10:06',14,2),('2026-10-21 11:15:39',14,4);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `login`
--

DROP TABLE IF EXISTS `login`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `login` (
  `id_pessoa_login` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) DEFAULT NULL,
  `password_hash` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id_pessoa_login`),
  UNIQUE KEY `usuario_UNIQUE` (`username`),
  CONSTRAINT `fk_Login_Pessoas1` FOREIGN KEY (`id_pessoa_login`) REFERENCES `pessoas` (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `login`
--

LOCK TABLES `login` WRITE;
/*!40000 ALTER TABLE `login` DISABLE KEYS */;
INSERT INTO `login` VALUES (1,'Senai512','$2b$10$wzwPLSxM4N5KJAQ3ptTCQe9lLLyWkC2eNQ3pcYr8FNrd/QxVVlDjK'),(2,'Nessa','$2b$10$Z09MFHcEHDtCNT24sylr7OaXvfUEtTzpX5oR2BNQq22sUv0ibRFs2'),(3,'isa','$2b$10$safBH3T4RgbdVLjddtgx0uiU.XQqikYeyX6UvvAI.JSNjr4l1vxJu'),(4,'helen','$2b$10$ZMxOJjOJcrhjqJhjvY33FOrPGdnX4g6MiU2dnLwU9f.mj1rIExOVq'),(6,'manu','$2b$10$C6uQxmK94UDpsXis5SHFL.ZIdm/cLv2IHN/V3DKSjfAWyHi.niLly'),(7,'paoeafeto','$2b$10$IcyGkE1DMh60QFowRqKrVOw0.uxNkpz7LGXJAX9LnDHnkk/dS22Za'),(8,'belaessencia','$2b$10$MgOosREIoYSLtwsH2StOiOj5QrSLmX0dSiyrWONT59ALrcCKQ5zOq'),(9,'mundodepatas','$2b$10$0FXjAWeGRUCzC4jGXDTl2.1xTPKjppjdnHmKpmbR1t2b5McoiUNQ2'),(10,'anaclara','$2b$10$W3AjEdltzOzhqKoq8oR1O.Hy20FNRS3KFMwyWLVxkqaCbVSYJsVbe'),(11,'lucascosta','$2b$10$1WY8hii8Xyvr9LE.PC1.xuklgJM1ie1Kd1sWIH6NQv9zDIFJBCwNe'),(12,'marianaoliveira','$2b$10$Rp6XCdDnb8v/T0utGVd3w.a3IM1PveSWBM.I65NUlQIzq4TNGL44S'),(13,'pedroalmeida','$2b$10$eLC92nJ3XE9GKPJ2OdX4gu9dZTbbhpkIAU7Z7geneqv9mWwqc..Sy'),(14,'bia.souza','$2b$10$0O9nyqhP6/yOJwhH7mFYyOrwBD0zun2JudcQt0WosMoxGmrYyzf.W'),(15,'srleao','$2b$10$NHX7SKHFS0glws8vNtdwfeHPk3D2v0CMqes28FernUzzgOlegV20G'),(16,'jjjjj','$2b$10$Q5Z.kdTtK/S9CxJVbSIlZ.j.8x4zvl53gQU2q8GESG62h4SlQFSV6'),(17,'Jeff','$2b$10$bO3cURREbLdkSeGfip29oOn1Ly04QGkKz1fKyQZ2aZ/kspPLCEFIi');
/*!40000 ALTER TABLE `login` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `organizacao`
--

DROP TABLE IF EXISTS `organizacao`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `organizacao` (
  `id_organizacao` int NOT NULL AUTO_INCREMENT,
  `cpf` char(11) DEFAULT NULL,
  `cnpj` char(14) DEFAULT NULL,
  `data_criacao` date NOT NULL,
  `id_pessoa` int NOT NULL,
  `id_area_atuacao` int NOT NULL,
  PRIMARY KEY (`id_organizacao`),
  KEY `fk_Organizacao_Pessoas1` (`id_pessoa`),
  KEY `fk_Organizacao_AreaAtuacao1` (`id_area_atuacao`),
  CONSTRAINT `fk_Organizacao_AreaAtuacao1` FOREIGN KEY (`id_area_atuacao`) REFERENCES `areaatuacao` (`id_area_atuacao`),
  CONSTRAINT `fk_Organizacao_Pessoas1` FOREIGN KEY (`id_pessoa`) REFERENCES `pessoas` (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `organizacao`
--

LOCK TABLES `organizacao` WRITE;
/*!40000 ALTER TABLE `organizacao` DISABLE KEYS */;
INSERT INTO `organizacao` VALUES (1,NULL,'56512255441122','1997-05-22',1,1),(2,'45213658523',NULL,'2022-07-08',2,4),(3,NULL,'12345678000190','2022-05-11',7,6),(4,NULL,'12345678000190','2020-06-20',8,7),(5,NULL,'23456789000101','2018-01-07',9,8),(6,NULL,'46846848645454','2026-03-10',15,4);
/*!40000 ALTER TABLE `organizacao` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pessoas`
--

DROP TABLE IF EXISTS `pessoas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `pessoas` (
  `id_pessoa` int NOT NULL AUTO_INCREMENT,
  `nome` varchar(150) NOT NULL,
  `data_cad` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `tipo` enum('CLIENTE','ORGANIZACAO') NOT NULL,
  `url_foto_perfil` varchar(255) DEFAULT NULL,
  `avatar_padrao` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id_pessoa`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pessoas`
--

LOCK TABLES `pessoas` WRITE;
/*!40000 ALTER TABLE `pessoas` DISABLE KEYS */;
INSERT INTO `pessoas` VALUES (1,'Senai','2026-10-19 11:07:44','ORGANIZACAO',NULL,NULL),(2,'Nessa Doces','2026-10-19 11:21:12','ORGANIZACAO',NULL,NULL),(3,'Isabella','2026-10-19 11:33:13','CLIENTE',NULL,'gato'),(4,'Helen C.','2026-10-19 11:35:43','CLIENTE',NULL,NULL),(6,'Manuellla','2026-10-20 11:24:48','CLIENTE',NULL,NULL),(7,'Pão & Afeto','2026-10-20 13:32:17','ORGANIZACAO',NULL,NULL),(8,'Studio Bela Essência','2026-10-20 13:37:05','ORGANIZACAO',NULL,NULL),(9,'Mundo de Patas','2026-10-20 13:38:24','ORGANIZACAO',NULL,NULL),(10,'Ana Clara Martins','2026-10-20 14:03:28','CLIENTE',NULL,NULL),(11,'Lucas Ferreira Costa','2026-10-20 14:04:17','CLIENTE',NULL,NULL),(12,'Mariana Oliveira Santos','2026-10-20 14:05:12','CLIENTE',NULL,NULL),(13,'Pedro Henrique Almeida','2026-10-20 14:08:42','CLIENTE',NULL,NULL),(14,'Beatriz Souza Lima','2026-10-20 14:09:40','CLIENTE',NULL,NULL),(15,'Sr Leao','2026-10-21 11:45:35','ORGANIZACAO',NULL,NULL),(16,'noddd','2026-10-23 13:01:53','CLIENTE',NULL,NULL),(17,'Jefferson','2026-11-09 13:26:20','CLIENTE',NULL,NULL);
/*!40000 ALTER TABLE `pessoas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `posts`
--

DROP TABLE IF EXISTS `posts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `posts` (
  `id_post` int NOT NULL AUTO_INCREMENT,
  `vincularImagem` varchar(255) NOT NULL,
  `titulo` varchar(100) DEFAULT NULL,
  `descricao` text,
  `id_categoria` int NOT NULL,
  `status` enum('PUBLICADO','ARQUIVADO') NOT NULL,
  `id_organizacao` int NOT NULL,
  `data_postagem` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_post`),
  KEY `fk_Posts_Categorias1` (`id_categoria`),
  KEY `fk_posts_organizacao` (`id_organizacao`),
  CONSTRAINT `fk_Posts_Categorias1` FOREIGN KEY (`id_categoria`) REFERENCES `categorias` (`id_categoria`),
  CONSTRAINT `fk_posts_organizacao` FOREIGN KEY (`id_organizacao`) REFERENCES `organizacao` (`id_organizacao`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `posts`
--

LOCK TABLES `posts` WRITE;
/*!40000 ALTER TABLE `posts` DISABLE KEYS */;
INSERT INTO `posts` VALUES (1,'b98d972c2796044bcdfbaeb5.jpg','Kit Docinhos de festa','Kit com 32 docinhos de festa muito bom',1,'PUBLICADO',2,'2026-11-28 08:15:22'),(2,'c78221895f4686bf3b3df38e.jpg','Donuts','Donuts Variados com confete',1,'PUBLICADO',2,'2026-11-30 08:15:22'),(3,'e16040098acef89dde67c852.jpg','Nova Sede - Senai Hortolandia','Venha conhecer nossos novos cursos!',10,'PUBLICADO',1,'2026-11-20 08:15:22'),(4,'43a687eaebc3ced5b57d567c.jpg','Curso Senai Hortolandia','Venha conhecer nossos cursos!',10,'PUBLICADO',1,'2026-11-26 08:15:22'),(5,'1eeb04c141c5ebae2a0b9cbb.jpg','Cookie da Nessa','Cookies caseiros da Nessa',1,'PUBLICADO',2,'2026-12-03 08:15:22'),(12,'cb2684c7e87115d2db86c745.jpg','Brinquedos para pets','A diversão do seu melhor amigo está garantida! Temos brinquedos coloridos, bolinhas e cordas para deixar a rotina do seu pet mais alegre. Venha conferir nossas novidades!',12,'ARQUIVADO',5,NULL),(13,'34bae94d033ae2164379b621.jpeg','Coleiras e guias','Estilo e conforto para seu companheiro! Temos coleiras e guias em diferentes cores e modelos para acompanhar os passeios com mais praticidade. Consulte as opções disponíveis na Mundo de Patas!',12,'PUBLICADO',5,'2026-11-22 08:15:22'),(14,'679a352aa1bbef06e907c6f7.jpg','Bolo de chocolate artesanal','Nosso bolo de chocolate artesanal é preparado com muito carinho, massa fofinha, recheio cremoso de brigadeiro e uma cobertura irresistível!',1,'ARQUIVADO',2,NULL),(15,'09e298254e78bfe68d62be20.jpg','Headset Gamer RGB','leve sua experiência gamer com som imersivo, microfone com redução de ruído, conforto e iluminação RGB! Disponível na TechNova Solutions a partir de R$ 199,90.',6,'ARQUIVADO',2,NULL),(16,'927f2fb38ed9526cec0659fb.jpg','PROMOÇÃO!!!!!!','Todos os produtos pela metade do preço',1,'PUBLICADO',6,'2026-12-01 08:15:22'),(17,'9181552d45267e97c714bda3.png','Kit Medidor de Glicose','',5,'ARQUIVADO',2,'2026-12-01 10:13:07'),(18,'ba599bcce8f40768570180de.png','Gato desenho','Desenho gato decorativo',12,'ARQUIVADO',2,'2026-12-02 08:15:22'),(19,'3eef33a1563847fe9d91aeac.png','Wallpaper NASA','tela de fundo espaço',6,'ARQUIVADO',2,'2026-12-02 08:17:37'),(20,'021a6e033821cd1e33688952.jpg','Sala senai','Sala com alunos RS 200',12,'ARQUIVADO',2,'2026-12-02 10:03:12'),(21,'9ef4e4a0adbd6aa911120512.jpeg','Coleira','Venha conhecer',12,'ARQUIVADO',5,'2026-12-04 07:38:11');
/*!40000 ALTER TABLE `posts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `recuperacao_senha`
--

DROP TABLE IF EXISTS `recuperacao_senha`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `recuperacao_senha` (
  `id_recuperacao` int NOT NULL AUTO_INCREMENT,
  `id_pessoa_login` int NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `data_expiracao` datetime NOT NULL,
  `usado` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id_recuperacao`),
  KEY `id_pessoa_login` (`id_pessoa_login`),
  CONSTRAINT `recuperacao_senha_ibfk_1` FOREIGN KEY (`id_pessoa_login`) REFERENCES `login` (`id_pessoa_login`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb3;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `recuperacao_senha`
--

LOCK TABLES `recuperacao_senha` WRITE;
/*!40000 ALTER TABLE `recuperacao_senha` DISABLE KEYS */;
INSERT INTO `recuperacao_senha` VALUES (1,4,'42799c073300f45b775736a3b9b7f0790d32ea8d10a70752b458c46c66c835c7','2026-10-21 08:41:37',1);
/*!40000 ALTER TABLE `recuperacao_senha` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_pessoas_clientes`
--

DROP TABLE IF EXISTS `vw_pessoas_clientes`;
/*!50001 DROP VIEW IF EXISTS `vw_pessoas_clientes`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_pessoas_clientes` AS SELECT 
 1 AS `id_pessoa`,
 1 AS `nome`,
 1 AS `tipo`,
 1 AS `data_nascimento`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_pessoas_organizacao`
--

DROP TABLE IF EXISTS `vw_pessoas_organizacao`;
/*!50001 DROP VIEW IF EXISTS `vw_pessoas_organizacao`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_pessoas_organizacao` AS SELECT 
 1 AS `id_pessoa`,
 1 AS `nome`,
 1 AS `tipo`,
 1 AS `id_organizacao`,
 1 AS `cpf`,
 1 AS `cnpj`,
 1 AS `data_criacao`,
 1 AS `id_area_atuacao`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vw_pessoas_clientes`
--

/*!50001 DROP VIEW IF EXISTS `vw_pessoas_clientes`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_pessoas_clientes` AS select `pessoas`.`id_pessoa` AS `id_pessoa`,`pessoas`.`nome` AS `nome`,`pessoas`.`tipo` AS `tipo`,`clientes`.`data_nascimento` AS `data_nascimento` from (`pessoas` join `clientes` on((`pessoas`.`id_pessoa` = `clientes`.`id_pessoa`))) where (`pessoas`.`tipo` = 'CLIENTE') order by `pessoas`.`nome` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_pessoas_organizacao`
--

/*!50001 DROP VIEW IF EXISTS `vw_pessoas_organizacao`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_pessoas_organizacao` AS select `pessoas`.`id_pessoa` AS `id_pessoa`,`pessoas`.`nome` AS `nome`,`pessoas`.`tipo` AS `tipo`,`organizacao`.`id_organizacao` AS `id_organizacao`,`organizacao`.`cpf` AS `cpf`,`organizacao`.`cnpj` AS `cnpj`,`organizacao`.`data_criacao` AS `data_criacao`,`organizacao`.`id_area_atuacao` AS `id_area_atuacao` from (`pessoas` join `organizacao` on((`pessoas`.`id_pessoa` = `organizacao`.`id_pessoa`))) where (`pessoas`.`tipo` = 'ORGANIZACAO') order by `pessoas`.`nome` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-10  8:01:52
