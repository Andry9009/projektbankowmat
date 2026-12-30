-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Хост: 127.0.0.1
-- Время создания: Дек 30 2026 г., 13:19
-- Версия сервера: 10.4.32-MariaDB
-- Версия PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- База данных: `bankomat`
--

-- --------------------------------------------------------

--
-- Структура таблицы `atm_banknotes`
--

CREATE TABLE `atm_banknotes` (
  `currency_code` char(3) NOT NULL,
  `denomination` int(10) UNSIGNED NOT NULL,
  `quantity` int(10) UNSIGNED NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `atm_banknotes`
--

INSERT INTO `atm_banknotes` (`currency_code`, `denomination`, `quantity`) VALUES
('EUR', 10, 20),
('EUR', 20, 10),
('EUR', 50, 20),
('EUR', 100, 20),
('EUR', 200, 21),
('EUR', 500, 20),
('PLN', 20, 10),
('PLN', 50, 20),
('PLN', 100, 20),
('PLN', 200, 21),
('PLN', 500, 32),
('UAH', 100, 20),
('UAH', 200, 20),
('UAH', 500, 20),
('UAH', 1000, 20),
('UAH', 2000, 20),
('USD', 10, 20),
('USD', 20, 20),
('USD', 50, 20),
('USD', 100, 20);

-- --------------------------------------------------------

--
-- Структура таблицы `currencies`
--

CREATE TABLE `currencies` (
  `id` int(10) UNSIGNED NOT NULL,
  `code` char(3) NOT NULL,
  `name` varchar(40) NOT NULL,
  `symbol` varchar(8) NOT NULL,
  `rate_to_pln` decimal(12,6) NOT NULL
) ;

--
-- Дамп данных таблицы `currencies`
--

INSERT INTO `currencies` (`id`, `code`, `name`, `symbol`, `rate_to_pln`) VALUES
(1, 'PLN', 'Złoty', 'zł', 1.000000),
(2, 'EUR', 'Euro', '€', 4.300000),
(3, 'USD', 'Dolar', '$', 4.000000),
(4, 'UAH', 'Hrywna', '₴', 0.095000);

-- --------------------------------------------------------

--
-- Структура таблицы `transactions`
--

CREATE TABLE `transactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `username` varchar(32) NOT NULL,
  `type` varchar(32) NOT NULL,
  `currency_code` char(3) NOT NULL,
  `amount` decimal(14,2) NOT NULL,
  `amount_pln` decimal(14,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Дамп данных таблицы `transactions`
--

INSERT INTO `transactions` (`id`, `username`, `type`, `currency_code`, `amount`, `amount_pln`, `created_at`) VALUES
(1, 'User1', 'WYPŁATA', 'PLN', 10000.00, 10000.00, '2026-12-29 21:47:02'),
(2, 'User1', 'WPŁATA', 'PLN', 6000.00, 6000.00, '2026-12-29 22:00:19');

-- --------------------------------------------------------

--
-- Структура таблицы `users`
--

CREATE TABLE `users` (
  `username` varchar(32) NOT NULL,
  `pin` char(4) NOT NULL DEFAULT '0000',
  `balance` decimal(14,2) NOT NULL DEFAULT 0.00,
  `blocked` tinyint(1) NOT NULL DEFAULT 0,
  `failed_attempts` tinyint(3) UNSIGNED NOT NULL DEFAULT 0
) ;

--
-- Дамп данных таблицы `users`
--

INSERT INTO `users` (`username`, `pin`, `balance`, `blocked`, `failed_attempts`) VALUES
('User1', '5555', 96000.00, 0, 0),
('User2', '1111', 1000.00, 0, 0);

--
-- Индексы сохранённых таблиц
--

--
-- Индексы таблицы `atm_banknotes`
--
ALTER TABLE `atm_banknotes`
  ADD PRIMARY KEY (`currency_code`,`denomination`);

--
-- Индексы таблицы `currencies`
--
ALTER TABLE `currencies`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_currencies_code` (`code`);

--
-- Индексы таблицы `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ix_transactions_user_date` (`username`,`created_at`),
  ADD KEY `fk_transactions_currency` (`currency_code`);

--
-- Индексы таблицы `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`username`);

--
-- AUTO_INCREMENT для сохранённых таблиц
--

--
-- AUTO_INCREMENT для таблицы `currencies`
--
ALTER TABLE `currencies`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT для таблицы `transactions`
--
ALTER TABLE `transactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Ограничения внешнего ключа сохраненных таблиц
--

--
-- Ограничения внешнего ключа таблицы `atm_banknotes`
--
ALTER TABLE `atm_banknotes`
  ADD CONSTRAINT `fk_banknotes_currency` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON UPDATE CASCADE;

--
-- Ограничения внешнего ключа таблицы `transactions`
--
ALTER TABLE `transactions`
  ADD CONSTRAINT `fk_transactions_currency` FOREIGN KEY (`currency_code`) REFERENCES `currencies` (`code`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
