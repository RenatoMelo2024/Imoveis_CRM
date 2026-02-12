CREATE TABLE `configuracoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`chave` varchar(255) NOT NULL,
	`valor` text,
	`tipo` enum('string','number','boolean','json') DEFAULT 'string',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `configuracoes_id` PRIMARY KEY(`id`),
	CONSTRAINT `configuracoes_chave_unique` UNIQUE(`chave`)
);
--> statement-breakpoint
CREATE TABLE `consentimento_logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lead_id` int,
	`tipo` enum('cookies','marketing','dados_pessoais','dommus_sync') NOT NULL,
	`consentido` boolean NOT NULL,
	`ip` varchar(45),
	`user_agent` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `consentimento_logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dommus_auditoria` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lead_id` int NOT NULL,
	`status` enum('pendente','enviado','erro','falha_permanente') NOT NULL,
	`mensagem_erro` text,
	`resposta` json,
	`tentativas` int NOT NULL DEFAULT 0,
	`proxima_tentativa` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dommus_auditoria_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `empreendimentos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`descricao` text,
	`descricao_completa` text,
	`linha_negocio_id` int NOT NULL,
	`preco_inicial` decimal(15,2),
	`preco_final` decimal(15,2),
	`parcela_inicial` decimal(10,2),
	`endereco` varchar(255) NOT NULL,
	`bairro` varchar(255) NOT NULL,
	`cidade` varchar(255) NOT NULL,
	`estado` varchar(2) NOT NULL,
	`cep` varchar(10),
	`latitude` decimal(10,8),
	`longitude` decimal(11,8),
	`status` enum('lançamento','obras','entregue') NOT NULL,
	`data_lancamento` timestamp,
	`data_entrega` timestamp,
	`imagem_principal_url` text,
	`galeria_imagens` json,
	`meta_titulo` varchar(160),
	`meta_descricao` varchar(160),
	`meta_keywords` varchar(255),
	`total_unidades` int,
	`unidades_disponiveis` int,
	`area_privativa` decimal(10,2),
	`area_comum` decimal(10,2),
	`ativo` boolean NOT NULL DEFAULT true,
	`destaque` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `empreendimentos_id` PRIMARY KEY(`id`),
	CONSTRAINT `empreendimentos_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `eventos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lead_id` int,
	`tipo` enum('visualizacao','clique','formulario_enviado','whatsapp_clicado','telefone_clicado','empreendimento_visualizado','galeria_aberta') NOT NULL,
	`pagina` varchar(255),
	`elemento` varchar(255),
	`empreendimento_id` int,
	`ip` varchar(45),
	`user_agent` text,
	`referrer` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `eventos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `interacoes_lead` (
	`id` int AUTO_INCREMENT NOT NULL,
	`lead_id` int NOT NULL,
	`corretor_id` int,
	`tipo` enum('nota_interna','chamada','email','whatsapp','visita','proposta') NOT NULL,
	`descricao` text,
	`resultado` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `interacoes_lead_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`telefone` varchar(20) NOT NULL,
	`empreendimento_id` int,
	`linha_negocio_id` int,
	`origem` enum('homepage','empreendimento','landing_page','whatsapp','blog','anuncio','referencia','outro') NOT NULL,
	`campanha` varchar(255),
	`canal` varchar(255),
	`utm_source` varchar(255),
	`utm_medium` varchar(255),
	`utm_campaign` varchar(255),
	`utm_content` varchar(255),
	`utm_term` varchar(255),
	`ip` varchar(45),
	`user_agent` text,
	`referrer` text,
	`consentimento_marketing` boolean DEFAULT false,
	`consentimento_data` timestamp,
	`status` enum('novo','em_contato','visita_agendada','proposta','fechado','perdido') NOT NULL DEFAULT 'novo',
	`corretor_id` int,
	`dommus_id` varchar(255),
	`dommus_status` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `linhas_negocio` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`slug` varchar(255) NOT NULL,
	`descricao` text,
	`imagem_url` text,
	`ativa` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `linhas_negocio_id` PRIMARY KEY(`id`),
	CONSTRAINT `linhas_negocio_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','corretor') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_email_unique` UNIQUE(`email`);--> statement-breakpoint
CREATE INDEX `idx_lead_id` ON `consentimento_logs` (`lead_id`);--> statement-breakpoint
CREATE INDEX `idx_tipo` ON `consentimento_logs` (`tipo`);--> statement-breakpoint
CREATE INDEX `idx_lead_id` ON `dommus_auditoria` (`lead_id`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `dommus_auditoria` (`status`);--> statement-breakpoint
CREATE INDEX `idx_slug` ON `empreendimentos` (`slug`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `empreendimentos` (`status`);--> statement-breakpoint
CREATE INDEX `idx_ativo` ON `empreendimentos` (`ativo`);--> statement-breakpoint
CREATE INDEX `idx_lead_id` ON `eventos` (`lead_id`);--> statement-breakpoint
CREATE INDEX `idx_tipo` ON `eventos` (`tipo`);--> statement-breakpoint
CREATE INDEX `idx_empreendimento` ON `eventos` (`empreendimento_id`);--> statement-breakpoint
CREATE INDEX `idx_lead_id` ON `interacoes_lead` (`lead_id`);--> statement-breakpoint
CREATE INDEX `idx_corretor` ON `interacoes_lead` (`corretor_id`);--> statement-breakpoint
CREATE INDEX `idx_email` ON `leads` (`email`);--> statement-breakpoint
CREATE INDEX `idx_telefone` ON `leads` (`telefone`);--> statement-breakpoint
CREATE INDEX `idx_status` ON `leads` (`status`);--> statement-breakpoint
CREATE INDEX `idx_empreendimento` ON `leads` (`empreendimento_id`);--> statement-breakpoint
CREATE INDEX `idx_corretor` ON `leads` (`corretor_id`);--> statement-breakpoint
CREATE INDEX `idx_dommus_id` ON `leads` (`dommus_id`);