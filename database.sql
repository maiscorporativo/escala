-- Database schema for the "Escala" team scheduling system.
-- Can be imported directly into Hostinger phpMyAdmin or local MySQL instance.

CREATE DATABASE IF NOT EXISTS `escala_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `escala_db`;

-- 1. Table gestores
CREATE TABLE IF NOT EXISTS `gestores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `whatsapp` VARCHAR(50) NOT NULL,
  `senha_hash` VARCHAR(255) NOT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Table colaboradores
CREATE TABLE IF NOT EXISTS `colaboradores` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `gestor_id` INT NOT NULL,
  `nome` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `whatsapp` VARCHAR(50) NOT NULL,
  `senha_hash` VARCHAR(255) NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Ativo', -- 'Ativo', 'Inativo'
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`gestor_id`) REFERENCES `gestores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 3. Table eventos
CREATE TABLE IF NOT EXISTS `eventos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `gestor_criador_id` INT NOT NULL,
  `nome` VARCHAR(255) NOT NULL,
  `tipo` VARCHAR(100) NOT NULL, -- 'Simpósio', 'Feira', 'Viagem de Incentivo', 'Jantar', 'Corporativo Geral', etc.
  `descricao` TEXT,
  `data_inicio` DATETIME NOT NULL,
  `data_fim` DATETIME NOT NULL,
  `local` VARCHAR(255) NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Confirmado', -- 'Confirmado', 'Cancelado'
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`gestor_criador_id`) REFERENCES `gestores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Table evento_colaboradores (Pivot Table for scales)
CREATE TABLE IF NOT EXISTS `evento_colaboradores` (
  `evento_id` INT NOT NULL,
  `colaborador_id` INT NOT NULL,
  `status_confirmacao` VARCHAR(50) DEFAULT 'Pendente', -- 'Pendente', 'Aceito', 'Recusado'
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`evento_id`, `colaborador_id`),
  FOREIGN KEY (`evento_id`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`colaborador_id`) REFERENCES `colaboradores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Table recursos (vehicles, equipment, etc.)
CREATE TABLE IF NOT EXISTS `recursos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `nome` VARCHAR(255) NOT NULL,
  `tipo` VARCHAR(100) NOT NULL, -- 'Veículo', 'Equipamento', 'Outro'
  `descricao` TEXT,
  `status` VARCHAR(50) DEFAULT 'Disponível', -- 'Disponível', 'Manutenção'
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 6. Table evento_recursos (Pivot Table for resource allocation)
CREATE TABLE IF NOT EXISTS `evento_recursos` (
  `evento_id` INT NOT NULL,
  `recurso_id` INT NOT NULL,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`evento_id`, `recurso_id`),
  FOREIGN KEY (`evento_id`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`recurso_id`) REFERENCES `recursos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Table solicitacoes_emprestimo (Workflow to borrow a collaborator)
CREATE TABLE IF NOT EXISTS `solicitacoes_emprestimo` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `evento_id` INT NOT NULL,
  `colaborador_id` INT NOT NULL,
  `gestor_solicitante_id` INT NOT NULL,
  `gestor_dono_id` INT NOT NULL,
  `status` VARCHAR(50) DEFAULT 'Pendente', -- 'Pendente', 'Aprovado', 'Recusado'
  `observacao` TEXT,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`evento_id`) REFERENCES `eventos` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`colaborador_id`) REFERENCES `colaboradores` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`gestor_solicitante_id`) REFERENCES `gestores` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`gestor_dono_id`) REFERENCES `gestores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Table afastamentos (Vacations, medical leaves, etc.)
CREATE TABLE IF NOT EXISTS `afastamentos` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `colaborador_id` INT NOT NULL,
  `data_inicio` DATE NOT NULL,
  `data_fim` DATE NOT NULL,
  `motivo` VARCHAR(255) NOT NULL, -- 'Férias', 'Afastamento Médico', 'Outros'
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `atualizado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`colaborador_id`) REFERENCES `colaboradores` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 9. Table mensagens (Internal communications/notes)
CREATE TABLE IF NOT EXISTS `mensagens` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `remetente_id` INT NOT NULL,
  `remetente_tipo` VARCHAR(20) NOT NULL, -- 'gestor', 'colaborador'
  `destinatario_id` INT NOT NULL,
  `destinatario_tipo` VARCHAR(20) NOT NULL, -- 'gestor', 'colaborador'
  `texto` TEXT NOT NULL,
  `lido` TINYINT(1) DEFAULT 0,
  `criado_em` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Insert a default administrator/gestor (default password hash for '123456', which we will document or let them change)
-- Password hash generated using bcrypt ($2b$10$7v.GzW7wzP1tY.rR2l2lIu.i.R.V7C0gP7Uly1lX4j5h/0m3XqK2G is hash of 'senha123')
INSERT INTO `gestores` (`nome`, `email`, `whatsapp`, `senha_hash`) 
VALUES ('Gestor Padrão', 'admin@maiscorporativo.tur.br', '+5518997170772', '$2b$10$7v.GzW7wzP1tY.rR2l2lIu.i.R.V7C0gP7Uly1lX4j5h/0m3XqK2G')
ON DUPLICATE KEY UPDATE `nome` = `nome`;

INSERT INTO `gestores` (`nome`, `email`, `whatsapp`, `senha_hash`) 
VALUES ('Paulo Cardoso', 'paulo.cardoso@maiscorporativo.tur.br', '+5518997170772', '$2b$10$7v.GzW7wzP1tY.rR2l2lIu.i.R.V7C0gP7Uly1lX4j5h/0m3XqK2G')
ON DUPLICATE KEY UPDATE `nome` = `nome`;
