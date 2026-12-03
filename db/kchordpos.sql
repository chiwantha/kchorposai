-- phpMyAdmin SQL Dump
-- version 5.2.1deb3
-- https://www.phpmyadmin.net/
--

SET SQL_MODE = "STRICT_TRANS_TABLES,NO_AUTO_VALUE_ON_ZERO,NO_ENGINE_SUBSTITUTION";
SET NAMES utf8mb4;
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kchordpos`
--

-- --------------------------------------------------------

--
-- Table structure for table `adj_details`
--

CREATE TABLE `adj_details` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `type` enum('P','M') NOT NULL,
  `item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `note` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `adj_header`
--

CREATE TABLE `adj_header` (
  `id` int(11) NOT NULL,
  `type` enum('GRN','DAMAGE','OPENING_STOCK','MANUAL_FIX') NOT NULL,
  `reason` text NOT NULL,
  `note` text DEFAULT NULL,
  `date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) DEFAULT NULL,
  `phone` varchar(10) NOT NULL,
  `phone_alt` varchar(10) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `address` varchar(50) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `province` varchar(50) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `delivery`
--

CREATE TABLE `delivery` (
  `id` int(11) NOT NULL,
  `reference` enum('INV','JOB','ORD') DEFAULT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `customer_id` int(11) NOT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `phone` varchar(10) DEFAULT NULL,
  `address` varchar(50) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `province` varchar(50) DEFAULT NULL,
  `cod` tinyint(1) NOT NULL,
  `courier_id` int(11) NOT NULL,
  `tracking_no` varchar(25) DEFAULT NULL,
  `weight` decimal(10,4) NOT NULL,
  `delivery_charges` decimal(10,4) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `emp_designation`
--

CREATE TABLE `emp_designation` (
  `id` int(11) NOT NULL,
  `designation` varchar(100) NOT NULL,
  `icon` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `emp_master`
--

CREATE TABLE `emp_master` (
  `id` int(11) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `designation_id` int(11) NOT NULL,
  `phone` varchar(10) NOT NULL,
  `phone_alt` varchar(10) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `address` varchar(50) DEFAULT NULL,
  `joined_date` date NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `emp_users`
--

CREATE TABLE `emp_users` (
  `id` int(11) NOT NULL,
  `emp_id` int(11) NOT NULL,
  `username` varchar(10) NOT NULL,
  `password` varchar(100) NOT NULL,
  `role` tinyint(1) NOT NULL,
  `created_at` timestamp NOT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `grn_details`
--

CREATE TABLE `grn_details` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL,
  `unit_cost` decimal(10,4) NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  `note` varchar(200) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `grn_header`
--

CREATE TABLE `grn_header` (
  `id` int(11) NOT NULL,
  `supplier_id` int(11) NOT NULL,
  `po_id` int(11) NOT NULL,
  `invoice_no` varchar(10) NOT NULL,
  `total` decimal(10,0) NOT NULL,
  `date` date NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `inv_details`
--

CREATE TABLE `inv_details` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `item_name` varchar(100) NOT NULL,
  `unit_cost` decimal(10,4) NOT NULL,
  `unit_selling` decimal(10,4) NOT NULL,
  `quantity` int(11) NOT NULL,
  `line_total` decimal(10,4) NOT NULL,
  `warranty_id` int(11) DEFAULT NULL,
  `warranty_name` varchar(50) DEFAULT NULL,
  `warranty_end_date` date DEFAULT NULL,
  `note` varchar(250) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `inv_header`
--

CREATE TABLE `inv_header` (
  `id` int(11) NOT NULL,
  `inv_no` varchar(15) NOT NULL,
  `doc_type` enum('INVOICE','QUOTATION') NOT NULL,
  `customer_id` int(11) NOT NULL,
  `date` datetime NOT NULL DEFAULT current_timestamp(),
  `reference` enum('DIRECT','JOB','ORD','QUT') DEFAULT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `gross_total` decimal(10,4) NOT NULL,
  `discount` decimal(10,4) DEFAULT NULL,
  `delivery_charges` decimal(10,4) DEFAULT NULL,
  `net_total` decimal(10,4) NOT NULL,
  `settlement` enum('IMMEDIATE','CREDIT') NOT NULL,
  `credit_amount` decimal(10,4) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `quote_expiry_date` date DEFAULT NULL,
  `received` decimal(10,4) DEFAULT NULL,
  `change_due` decimal(10,4) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `payment_state` enum('PAID','PARTIAL','UNPAID') NOT NULL DEFAULT 'UNPAID',
  `state` enum('ACTIVE','VOID','DRAFT') NOT NULL DEFAULT 'ACTIVE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `job_details`
--

CREATE TABLE `job_details` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `inv_header_id` int(11) DEFAULT NULL,
  `inv_details_id` int(11) DEFAULT NULL,
  `item_id` int(11) DEFAULT NULL,
  `category_id` int(11) DEFAULT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `model` varchar(100) DEFAULT NULL,
  `serial` varchar(100) DEFAULT NULL,
  `username` varchar(50) DEFAULT NULL,
  `password` varchar(50) DEFAULT NULL,
  `accessories` text DEFAULT NULL,
  `problem` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_header`
--

CREATE TABLE `job_header` (
  `id` int(11) NOT NULL,
  `job_no` varchar(15) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `warranty` tinyint(1) NOT NULL DEFAULT 0,
  `gross` decimal(10,4) NOT NULL,
  `discount` decimal(10,4) DEFAULT NULL,
  `net` decimal(10,4) NOT NULL,
  `invoice_id` int(11) DEFAULT NULL,
  `deadline` datetime DEFAULT NULL,
  `start` datetime DEFAULT NULL,
  `finish` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_items`
--

CREATE TABLE `job_items` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `billing` enum('NORMAL','WARRANTY') NOT NULL,
  `unit_cost` decimal(10,4) DEFAULT NULL,
  `unit_price` decimal(10,4) NOT NULL,
  `quantity` int(11) NOT NULL,
  `line_total` decimal(10,4) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `mst_brand`
--

CREATE TABLE `mst_brand` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `mst_category`
--

CREATE TABLE `mst_category` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `icon` varchar(100) NOT NULL DEFAULT 'package',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp(),
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `mst_courier`
--

CREATE TABLE `mst_courier` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `code` varchar(20) DEFAULT NULL,
  `api_endpoint` varchar(250) DEFAULT NULL,
  `api_key` varchar(250) DEFAULT NULL,
  `api_secret` varchar(250) DEFAULT NULL,
  `first_kg_cost` decimal(10,4) NOT NULL,
  `additional_kg_cost` decimal(10,4) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `mst_items`
--

CREATE TABLE `mst_items` (
  `id` int(11) NOT NULL,
  `code` varchar(10) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(100) DEFAULT NULL,
  `category_id` int(11) NOT NULL,
  `brand_id` int(11) DEFAULT NULL,
  `warranty_id` int(11) DEFAULT NULL,
  `cost` decimal(10,4) NOT NULL,
  `selling` decimal(10,4) NOT NULL,
  `weight` decimal(10,4) NOT NULL DEFAULT 0.0000,
  `is_selling_flex` tinyint(1) NOT NULL DEFAULT 0,
  `is_serial` tinyint(1) NOT NULL,
  `type` char(1) NOT NULL DEFAULT 'P',
  `is_bom` tinyint(1) DEFAULT 0,
  `online` tinyint(1) NOT NULL DEFAULT 0,
  `reorder_level` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `mst_items_bom`
--

CREATE TABLE `mst_items_bom` (
  `id` int(11) NOT NULL,
  `parent_item_id` int(11) NOT NULL,
  `material_item_id` int(11) NOT NULL,
  `quantity` decimal(12,4) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `mst_suppliers`
--

CREATE TABLE `mst_suppliers` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `agent` varchar(150) DEFAULT NULL,
  `phone` varchar(12) NOT NULL,
  `whatsapp` varchar(12) DEFAULT NULL,
  `email` varchar(50) DEFAULT NULL,
  `address` varchar(150) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `mst_warranty`
--

CREATE TABLE `mst_warranty` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `type` enum('NONE','SHOP','SERVICE','SUPPLIER') NOT NULL,
  `duration` decimal(10,2) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `ord_header`
--

CREATE TABLE `ord_header` (
  `id` int(11) NOT NULL,
  `ord_no` varchar(15) NOT NULL,
  `customer_id` int(11) NOT NULL,
  `type` enum('WEB','POS') NOT NULL DEFAULT 'POS',
  `delivery` tinyint(1) NOT NULL DEFAULT 0,
  `free_delivery` tinyint(1) NOT NULL DEFAULT 0,
  `gross` decimal(10,4) NOT NULL,
  `discount` decimal(10,4) DEFAULT NULL,
  `net` decimal(10,4) NOT NULL,
  `invoice_id` int(11) DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `start` datetime DEFAULT NULL,
  `finish` datetime DEFAULT NULL,
  `note` text DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `payment_state` enum('PAID','PARTIAL','UNPAID','') NOT NULL DEFAULT 'UNPAID',
  `state` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ord_items`
--

CREATE TABLE `ord_items` (
  `id` int(11) NOT NULL,
  `header_id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `unit_weight` decimal(10,4) DEFAULT NULL,
  `unit_cost` decimal(10,4) NOT NULL,
  `unit_selling` decimal(10,4) NOT NULL,
  `quantity` int(11) NOT NULL,
  `line_total` decimal(10,4) NOT NULL,
  `warranty_id` int(11) DEFAULT NULL,
  `warranty_name` varchar(50) DEFAULT NULL,
  `warranty_end_date` date DEFAULT NULL,
  `note` varchar(250) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(4) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock`
--

CREATE TABLE `stock` (
  `id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `quantity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_items_serials`
--

CREATE TABLE `stock_items_serials` (
  `id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `serial` varchar(100) NOT NULL,
  `stock` tinyint(1) NOT NULL,
  `reference` enum('INV','RTN','GRN','JOB','ADJ','ORD') DEFAULT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `stock_movements`
--

CREATE TABLE `stock_movements` (
  `id` int(11) NOT NULL,
  `item_id` int(11) NOT NULL,
  `type` enum('IN','OUT') NOT NULL,
  `quantity` int(11) NOT NULL,
  `reference` enum('INV','RTN','GRN','JOB','ADJ','ORD') NOT NULL,
  `reference_id` int(11) DEFAULT NULL,
  `note` varchar(200) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `trn_expenses`
--

CREATE TABLE `trn_expenses` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `category` varchar(50) NOT NULL,
  `payee` varchar(150) NOT NULL,
  `description` varchar(500) NOT NULL,
  `amount` decimal(13,2) NOT NULL,
  `note` text DEFAULT NULL,
  `void_reason` varchar(150) DEFAULT NULL,
  `user_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT NULL ON UPDATE current_timestamp(),
  `state` enum('ACTIVE','VOID') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Table structure for table `trn_payments`
--

CREATE TABLE `trn_payments` (
  `id` int(11) NOT NULL,
  `reference` enum('JOB','EXP','ORD','INV') NOT NULL,
  `reference_Id` int(11) NOT NULL,
  `type` enum('IN','OUT') NOT NULL,
  `payment_method` enum('CASH','CARD','BANK') NOT NULL,
  `amount` decimal(10,4) NOT NULL,
  `card_type` enum('VISA','MASTER') DEFAULT NULL,
  `card_digits` varchar(4) DEFAULT NULL,
  `receipt_no` varchar(100) DEFAULT NULL,
  `note` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT NULL,
  `state` tinyint(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
--


-- --------------------------------------------------------

--
-- Stand-in structure for view `vw_item_bom_costs`
-- (See below for the actual view)
--
CREATE TABLE `vw_item_bom_costs` (
`parent_item_id` int(11)
,`material_cost` decimal(41,4)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Structure for view `vw_item_bom_costs`
--
DROP TABLE IF EXISTS `vw_item_bom_costs`;

CREATE ALGORITHM=UNDEFINED SQL SECURITY INVOKER VIEW `vw_item_bom_costs`  AS SELECT `b`.`parent_item_id` AS `parent_item_id`, CASE WHEN count(0) = sum(case when `m`.`state` = 1 AND `m`.`is_bom` = 0 AND `m`.`cost` is not null AND `m`.`cost` >= 0 then 1 else 0 end) THEN round(sum(`b`.`quantity` * `m`.`cost`),4) ELSE NULL END AS `material_cost` FROM (`mst_items_bom` `b` join `mst_items` `m` on(`m`.`id` = `b`.`material_item_id`)) GROUP BY `b`.`parent_item_id` ;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `adj_details`
--
ALTER TABLE `adj_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `adj_header_id` (`header_id`);

--
-- Indexes for table `adj_header`
--
ALTER TABLE `adj_header`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `delivery`
--
ALTER TABLE `delivery`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cust_id_keuy` (`customer_id`);

--
-- Indexes for table `emp_designation`
--
ALTER TABLE `emp_designation`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `emp_master`
--
ALTER TABLE `emp_master`
  ADD PRIMARY KEY (`id`),
  ADD KEY `des_id` (`designation_id`),
  ADD KEY `create_byy` (`created_by`);

--
-- Indexes for table `emp_users`
--
ALTER TABLE `emp_users`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empid` (`emp_id`);

--
-- Indexes for table `grn_details`
--
ALTER TABLE `grn_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `grn_header_id` (`header_id`),
  ADD KEY `mst_item_id_f` (`item_id`);

--
-- Indexes for table `grn_header`
--
ALTER TABLE `grn_header`
  ADD PRIMARY KEY (`id`),
  ADD KEY `supplier_id` (`supplier_id`);

--
-- Indexes for table `inv_details`
--
ALTER TABLE `inv_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `header_uid` (`header_id`);

--
-- Indexes for table `inv_header`
--
ALTER TABLE `inv_header`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mst_user_id` (`user_id`),
  ADD KEY `customer_Ids` (`customer_id`);

--
-- Indexes for table `job_details`
--
ALTER TABLE `job_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mst_item_id_j` (`item_id`),
  ADD KEY `mst_cat_id_j` (`category_id`),
  ADD KEY `mst_brand_id_j` (`brand_id`),
  ADD KEY `job_header_id` (`header_id`);

--
-- Indexes for table `job_header`
--
ALTER TABLE `job_header`
  ADD PRIMARY KEY (`id`),
  ADD KEY `customer_id` (`customer_id`);

--
-- Indexes for table `job_items`
--
ALTER TABLE `job_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `j_item_id` (`item_id`),
  ADD KEY `j_header_id` (`header_id`);

--
-- Indexes for table `mst_brand`
--
ALTER TABLE `mst_brand`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `mst_category`
--
ALTER TABLE `mst_category`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `mst_courier`
--
ALTER TABLE `mst_courier`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `mst_items`
--
ALTER TABLE `mst_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `brand_id` (`brand_id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `warranty_id` (`warranty_id`);

--
-- Indexes for table `mst_items_bom`
--
ALTER TABLE `mst_items_bom`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_item_material` (`parent_item_id`,`material_item_id`),
  ADD KEY `material_item_id` (`material_item_id`);

--
-- Indexes for table `mst_suppliers`
--
ALTER TABLE `mst_suppliers`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `mst_warranty`
--
ALTER TABLE `mst_warranty`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `ord_header`
--
ALTER TABLE `ord_header`
  ADD PRIMARY KEY (`id`),
  ADD KEY `cust_id_key` (`customer_id`);

--
-- Indexes for table `ord_items`
--
ALTER TABLE `ord_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `ord_h_keyy` (`header_id`),
  ADD KEY `item_id_or` (`item_id`),
  ADD KEY `warr_id_or` (`warranty_id`);

--
-- Indexes for table `stock`
--
ALTER TABLE `stock`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_item` (`item_id`);

--
-- Indexes for table `stock_items_serials`
--
ALTER TABLE `stock_items_serials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `mst_item_id` (`item_id`);

--
-- Indexes for table `stock_movements`
--
ALTER TABLE `stock_movements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `item_id` (`item_id`);

--
-- Indexes for table `trn_expenses`
--
ALTER TABLE `trn_expenses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trn_payments`
--
ALTER TABLE `trn_payments`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `adj_details`
--
ALTER TABLE `adj_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `adj_header`
--
ALTER TABLE `adj_header`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `delivery`
--
ALTER TABLE `delivery`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emp_designation`
--
ALTER TABLE `emp_designation`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emp_master`
--
ALTER TABLE `emp_master`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `emp_users`
--
ALTER TABLE `emp_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `grn_details`
--
ALTER TABLE `grn_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `grn_header`
--
ALTER TABLE `grn_header`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `inv_details`
--
ALTER TABLE `inv_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `inv_header`
--
ALTER TABLE `inv_header`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_details`
--
ALTER TABLE `job_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_header`
--
ALTER TABLE `job_header`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `job_items`
--
ALTER TABLE `job_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_brand`
--
ALTER TABLE `mst_brand`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_category`
--
ALTER TABLE `mst_category`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_courier`
--
ALTER TABLE `mst_courier`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_items`
--
ALTER TABLE `mst_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_items_bom`
--
ALTER TABLE `mst_items_bom`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_suppliers`
--
ALTER TABLE `mst_suppliers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `mst_warranty`
--
ALTER TABLE `mst_warranty`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ord_header`
--
ALTER TABLE `ord_header`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ord_items`
--
ALTER TABLE `ord_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock`
--
ALTER TABLE `stock`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_items_serials`
--
ALTER TABLE `stock_items_serials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `stock_movements`
--
ALTER TABLE `stock_movements`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `trn_expenses`
--
ALTER TABLE `trn_expenses`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `trn_payments`
--
ALTER TABLE `trn_payments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `adj_details`
--
ALTER TABLE `adj_details`
  ADD CONSTRAINT `adj_header_id` FOREIGN KEY (`header_id`) REFERENCES `adj_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `delivery`
--
ALTER TABLE `delivery`
  ADD CONSTRAINT `cust_id_keuy` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

--
-- Constraints for table `emp_master`
--
ALTER TABLE `emp_master`
  ADD CONSTRAINT `create_byy` FOREIGN KEY (`created_by`) REFERENCES `emp_master` (`id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `des_id` FOREIGN KEY (`designation_id`) REFERENCES `emp_designation` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `emp_users`
--
ALTER TABLE `emp_users`
  ADD CONSTRAINT `empid` FOREIGN KEY (`emp_id`) REFERENCES `emp_master` (`id`) ON UPDATE CASCADE;

--
-- Constraints for table `grn_details`
--
ALTER TABLE `grn_details`
  ADD CONSTRAINT `grn_header_id` FOREIGN KEY (`header_id`) REFERENCES `grn_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `mst_item_id_f` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `grn_header`
--
ALTER TABLE `grn_header`
  ADD CONSTRAINT `supplier_id` FOREIGN KEY (`supplier_id`) REFERENCES `mst_suppliers` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `inv_details`
--
ALTER TABLE `inv_details`
  ADD CONSTRAINT `header_uid` FOREIGN KEY (`header_id`) REFERENCES `inv_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `inv_header`
--
ALTER TABLE `inv_header`
  ADD CONSTRAINT `customer_Ids` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`),
  ADD CONSTRAINT `mst_user_id` FOREIGN KEY (`user_id`) REFERENCES `emp_master` (`id`);

--
-- Constraints for table `job_details`
--
ALTER TABLE `job_details`
  ADD CONSTRAINT `job_header_id` FOREIGN KEY (`header_id`) REFERENCES `job_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `mst_brand_id_j` FOREIGN KEY (`brand_id`) REFERENCES `mst_brand` (`id`),
  ADD CONSTRAINT `mst_cat_id_j` FOREIGN KEY (`category_id`) REFERENCES `mst_category` (`id`),
  ADD CONSTRAINT `mst_item_id_j` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`);

--
-- Constraints for table `job_header`
--
ALTER TABLE `job_header`
  ADD CONSTRAINT `customer_id` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

--
-- Constraints for table `job_items`
--
ALTER TABLE `job_items`
  ADD CONSTRAINT `j_header_id` FOREIGN KEY (`header_id`) REFERENCES `job_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `j_item_id` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`);

--
-- Constraints for table `mst_items`
--
ALTER TABLE `mst_items`
  ADD CONSTRAINT `brand_id` FOREIGN KEY (`brand_id`) REFERENCES `mst_brand` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `category_id` FOREIGN KEY (`category_id`) REFERENCES `mst_category` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `warranty_id` FOREIGN KEY (`warranty_id`) REFERENCES `mst_warranty` (`id`);

--
-- Constraints for table `mst_items_bom`
--
ALTER TABLE `mst_items_bom`
  ADD CONSTRAINT `mst_items_bom_ibfk_1` FOREIGN KEY (`parent_item_id`) REFERENCES `mst_items` (`id`),
  ADD CONSTRAINT `mst_items_bom_ibfk_2` FOREIGN KEY (`material_item_id`) REFERENCES `mst_items` (`id`);

--
-- Constraints for table `ord_header`
--
ALTER TABLE `ord_header`
  ADD CONSTRAINT `cust_id_key` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`id`);

--
-- Constraints for table `ord_items`
--
ALTER TABLE `ord_items`
  ADD CONSTRAINT `item_id_or` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`),
  ADD CONSTRAINT `ord_h_keyy` FOREIGN KEY (`header_id`) REFERENCES `ord_header` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `warr_id_or` FOREIGN KEY (`warranty_id`) REFERENCES `mst_warranty` (`id`);

--
-- Constraints for table `stock`
--
ALTER TABLE `stock`
  ADD CONSTRAINT `item_id_mst` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `stock_items_serials`
--
ALTER TABLE `stock_items_serials`
  ADD CONSTRAINT `mst_item_id` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Constraints for table `stock_movements`
--
ALTER TABLE `stock_movements`
  ADD CONSTRAINT `item_id` FOREIGN KEY (`item_id`) REFERENCES `mst_items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;



ALTER TABLE job_header ADD COLUMN payment_state ENUM('PAID','PARTIAL','UNPAID') NOT NULL DEFAULT 'UNPAID';
ALTER TABLE stock MODIFY quantity DECIMAL(16,4) NOT NULL;
ALTER TABLE stock_movements MODIFY quantity DECIMAL(16,4) NOT NULL;
ALTER TABLE adj_details MODIFY quantity DECIMAL(16,4) NOT NULL;
ALTER TABLE trn_payments ADD COLUMN request_key VARCHAR(64) NULL;
CREATE UNIQUE INDEX uq_payment_request ON trn_payments(request_key);
CREATE INDEX ix_payment_reference ON trn_payments(reference,reference_Id,state,type);
CREATE INDEX ix_stock_reference ON stock_movements(reference,reference_id,state);
CREATE INDEX ix_invoice_credit ON inv_header(doc_type,state,settlement,payment_state);
CREATE OR REPLACE SQL SECURITY INVOKER VIEW vw_item_bom_costs AS SELECT b.parent_item_id, CASE WHEN COUNT(*)=SUM(CASE WHEN m.state=1 AND m.is_bom=0 AND m.type='P' AND m.is_serial=0 AND m.cost>=0 AND b.quantity>0 THEN 1 ELSE 0 END) THEN ROUND(SUM(b.quantity*m.cost),4) ELSE NULL END AS material_cost FROM mst_items_bom b JOIN mst_items m ON m.id=b.material_item_id GROUP BY b.parent_item_id;

-- Fresh synthetic dataset only: 2026-11-20 through 2026-12-03.
START TRANSACTION;
INSERT INTO `emp_designation` (`id`,`designation`,`icon`,`created_at`) VALUES
(1,'Root','shield-check','2026-11-20 08:00:00'),
(2,'Admin','shield','2026-11-20 08:00:00'),
(3,'Cashier','banknote','2026-11-20 08:00:00'),
(4,'Technician','wrench','2026-11-20 08:00:00'),
(5,'Storekeeper','warehouse','2026-11-20 08:00:00'),
(6,'Accountant','calculator','2026-11-20 08:00:00');
INSERT INTO `emp_master` (`id`,`first_name`,`last_name`,`designation_id`,`phone`,`email`,`joined_date`,`created_by`,`created_at`) VALUES
(1,'Demo','Administrator',1,'0000000001','root@example.invalid','2026-11-20',1,'2026-11-20 08:00:00'),
(2,'Demo','Cashier',3,'0000000002','cashier@example.invalid','2026-11-20',1,'2026-11-20 08:00:00'),
(3,'Demo','Manager',2,'0000000003','manager@example.invalid','2026-11-20',1,'2026-11-20 08:00:00'),
(4,'Demo','Technician',4,'0000000004','tech@example.invalid','2026-11-20',1,'2026-11-20 08:00:00');
INSERT INTO `emp_users` (`id`,`emp_id`,`username`,`password`,`role`,`created_at`,`state`) VALUES
(1,1,'root','$2b$10$DxledcOCAm1jJ.jShQfkn.sZAxF6ngN8MQe2RbIabWoW/KbU1fz0.',1,'2026-11-20 08:00:00',1),
(2,2,'cashier','$2b$10$j0MpxggaBi.Nh/wK1rIwE.XTiDoy6LBEFS.X0mD4dcAckjy636SSW',0,'2026-11-20 08:00:00',1),
(3,3,'manager','$2b$10$YPNJ6ERWSTu7HYpYG4juaed079I8e0V6uGbLtjZhnPMMn2nztUChi',1,'2026-11-20 08:00:00',1),
(4,4,'tech','$2b$10$2rYh8YChOZ4bUD5kzy0hM.tAS1Phb.gNGq2tZlnISUO4h4XoiUIOS',0,'2026-11-20 08:00:00',1);
INSERT INTO `mst_category` (`id`,`name`,`icon`,`created_at`) VALUES
(1,'Photo & Print','package','2026-11-20 08:00:00'),
(2,'Frames','package','2026-11-20 08:00:00'),
(3,'Packaging','package','2026-11-20 08:00:00'),
(4,'Computer Accessories','package','2026-11-20 08:00:00'),
(5,'Storage','package','2026-11-20 08:00:00'),
(6,'Repairs','package','2026-11-20 08:00:00'),
(7,'Gift Packages','package','2026-11-20 08:00:00'),
(8,'Office Supplies','package','2026-11-20 08:00:00');
INSERT INTO `mst_brand` (`id`,`name`,`created_at`) VALUES
(1,'Demo Generic','2026-11-20 08:00:00'),
(2,'Demo Printworks','2026-11-20 08:00:00'),
(3,'Demo Framecraft','2026-11-20 08:00:00'),
(4,'Demo Tech','2026-11-20 08:00:00'),
(5,'Demo Office','2026-11-20 08:00:00');
INSERT INTO `mst_warranty` (`id`,`name`,`type`,`duration`,`created_at`) VALUES
(1,'No Warranty','NONE',0,'2026-11-20 08:00:00'),
(2,'3 Months Shop Warranty','SHOP',3,'2026-11-20 08:00:00'),
(3,'6 Months Shop Warranty','SHOP',6,'2026-11-20 08:00:00'),
(4,'1 Year Supplier Warranty','SUPPLIER',12,'2026-11-20 08:00:00');
INSERT INTO `mst_suppliers` (`id`,`name`,`agent`,`phone`,`email`,`address`,`created_at`) VALUES
(1,'Demo Supplier 01','Demo Agent 01','0000000101','supplier1@example.invalid','Demo Industrial Park 1','2026-11-20 08:00:00'),
(2,'Demo Supplier 02','Demo Agent 02','0000000102','supplier2@example.invalid','Demo Industrial Park 2','2026-11-20 08:00:00'),
(3,'Demo Supplier 03','Demo Agent 03','0000000103','supplier3@example.invalid','Demo Industrial Park 3','2026-11-20 08:00:00'),
(4,'Demo Supplier 04','Demo Agent 04','0000000104','supplier4@example.invalid','Demo Industrial Park 4','2026-11-20 08:00:00'),
(5,'Demo Supplier 05','Demo Agent 05','0000000105','supplier5@example.invalid','Demo Industrial Park 5','2026-11-20 08:00:00'),
(6,'Demo Supplier 06','Demo Agent 06','0000000106','supplier6@example.invalid','Demo Industrial Park 6','2026-11-20 08:00:00'),
(7,'Demo Supplier 07','Demo Agent 07','0000000107','supplier7@example.invalid','Demo Industrial Park 7','2026-11-20 08:00:00'),
(8,'Demo Supplier 08','Demo Agent 08','0000000108','supplier8@example.invalid','Demo Industrial Park 8','2026-11-20 08:00:00');
INSERT INTO `customers` (`id`,`first_name`,`last_name`,`phone`,`email`,`address`,`city`,`province`,`created_at`) VALUES
(1,'Taylor','Demo 001','0000000001','customer1@example.invalid','Demo Lane 1','Kelaniya','Western','2026-11-20 08:00:00'),
(2,'Alex','Demo 002','0000000002','customer2@example.invalid','Demo Lane 2','Colombo','Western','2026-11-20 08:00:00'),
(3,'Riley','Demo 003','0000000003','customer3@example.invalid','Demo Lane 3','Kandy','Western','2026-11-20 08:00:00'),
(4,'Alex','Demo 004','0000000004','customer4@example.invalid','Demo Lane 4','Kadawatha','Western','2026-11-20 08:00:00'),
(5,'Cameron','Demo 005','0000000005','customer5@example.invalid','Demo Lane 5','Colombo','Western','2026-11-20 08:00:00'),
(6,'Riley','Demo 006','0000000006','customer6@example.invalid','Demo Lane 6','Colombo','Western','2026-11-20 08:00:00'),
(7,'Casey','Demo 007','0000000007','customer7@example.invalid','Demo Lane 7','Gampaha','Western','2026-11-21 08:00:00'),
(8,'Jordan','Demo 008','0000000008','customer8@example.invalid','Demo Lane 8','Kandy','Western','2026-11-21 08:00:00'),
(9,'Cameron','Demo 009','0000000009','customer9@example.invalid','Demo Lane 9','Kelaniya','Western','2026-11-21 08:00:00'),
(10,'Robin','Demo 010','0000000010','customer10@example.invalid','Demo Lane 10','Kadawatha','Western','2026-11-21 08:00:00'),
(11,'Cameron','Demo 011','0000000011','customer11@example.invalid','Demo Lane 11','Gampaha','Western','2026-11-21 08:00:00'),
(12,'Cameron','Demo 012','0000000012','customer12@example.invalid','Demo Lane 12','Kandy','Western','2026-11-21 08:00:00'),
(13,'Robin','Demo 013','0000000013','customer13@example.invalid','Demo Lane 13','Kelaniya','Western','2026-11-22 08:00:00'),
(14,'Riley','Demo 014','0000000014','customer14@example.invalid','Demo Lane 14','Gampaha','Western','2026-11-22 08:00:00'),
(15,'Taylor','Demo 015','0000000015','customer15@example.invalid','Demo Lane 15','Colombo','Western','2026-11-22 08:00:00'),
(16,'Casey','Demo 016','0000000016','customer16@example.invalid','Demo Lane 16','Gampaha','Western','2026-11-22 08:00:00'),
(17,'Jamie','Demo 017','0000000017','customer17@example.invalid','Demo Lane 17','Colombo','Western','2026-11-22 08:00:00'),
(18,'Avery','Demo 018','0000000018','customer18@example.invalid','Demo Lane 18','Kelaniya','Western','2026-11-22 08:00:00'),
(19,'Jordan','Demo 019','0000000019','customer19@example.invalid','Demo Lane 19','Gampaha','Western','2026-11-23 08:00:00'),
(20,'Taylor','Demo 020','0000000020','customer20@example.invalid','Demo Lane 20','Gampaha','Western','2026-11-23 08:00:00'),
(21,'Morgan','Demo 021','0000000021','customer21@example.invalid','Demo Lane 21','Negombo','Western','2026-11-23 08:00:00'),
(22,'Robin','Demo 022','0000000022','customer22@example.invalid','Demo Lane 22','Gampaha','Western','2026-11-23 08:00:00'),
(23,'Riley','Demo 023','0000000023','customer23@example.invalid','Demo Lane 23','Negombo','Western','2026-11-23 08:00:00'),
(24,'Avery','Demo 024','0000000024','customer24@example.invalid','Demo Lane 24','Kelaniya','Western','2026-11-23 08:00:00'),
(25,'Taylor','Demo 025','0000000025','customer25@example.invalid','Demo Lane 25','Kelaniya','Western','2026-11-24 08:00:00'),
(26,'Jamie','Demo 026','0000000026','customer26@example.invalid','Demo Lane 26','Gampaha','Western','2026-11-24 08:00:00'),
(27,'Casey','Demo 027','0000000027','customer27@example.invalid','Demo Lane 27','Colombo','Western','2026-11-24 08:00:00'),
(28,'Riley','Demo 028','0000000028','customer28@example.invalid','Demo Lane 28','Kelaniya','Western','2026-11-24 08:00:00'),
(29,'Morgan','Demo 029','0000000029','customer29@example.invalid','Demo Lane 29','Kadawatha','Western','2026-11-24 08:00:00'),
(30,'Robin','Demo 030','0000000030','customer30@example.invalid','Demo Lane 30','Kadawatha','Western','2026-11-24 08:00:00'),
(31,'Riley','Demo 031','0000000031','customer31@example.invalid','Demo Lane 31','Negombo','Western','2026-11-25 08:00:00'),
(32,'Jordan','Demo 032','0000000032','customer32@example.invalid','Demo Lane 32','Kadawatha','Western','2026-11-25 08:00:00'),
(33,'Robin','Demo 033','0000000033','customer33@example.invalid','Demo Lane 33','Gampaha','Western','2026-11-25 08:00:00'),
(34,'Avery','Demo 034','0000000034','customer34@example.invalid','Demo Lane 34','Kelaniya','Western','2026-11-25 08:00:00'),
(35,'Casey','Demo 035','0000000035','customer35@example.invalid','Demo Lane 35','Colombo','Western','2026-11-25 08:00:00'),
(36,'Riley','Demo 036','0000000036','customer36@example.invalid','Demo Lane 36','Kadawatha','Western','2026-11-25 08:00:00'),
(37,'Avery','Demo 037','0000000037','customer37@example.invalid','Demo Lane 37','Kadawatha','Western','2026-11-26 08:00:00'),
(38,'Riley','Demo 038','0000000038','customer38@example.invalid','Demo Lane 38','Gampaha','Western','2026-11-26 08:00:00'),
(39,'Cameron','Demo 039','0000000039','customer39@example.invalid','Demo Lane 39','Kadawatha','Western','2026-11-26 08:00:00'),
(40,'Morgan','Demo 040','0000000040','customer40@example.invalid','Demo Lane 40','Kelaniya','Western','2026-11-26 08:00:00'),
(41,'Jordan','Demo 041','0000000041','customer41@example.invalid','Demo Lane 41','Colombo','Western','2026-11-26 08:00:00'),
(42,'Riley','Demo 042','0000000042','customer42@example.invalid','Demo Lane 42','Colombo','Western','2026-11-26 08:00:00'),
(43,'Casey','Demo 043','0000000043','customer43@example.invalid','Demo Lane 43','Negombo','Western','2026-11-27 08:00:00'),
(44,'Robin','Demo 044','0000000044','customer44@example.invalid','Demo Lane 44','Kelaniya','Western','2026-11-27 08:00:00'),
(45,'Avery','Demo 045','0000000045','customer45@example.invalid','Demo Lane 45','Kadawatha','Western','2026-11-27 08:00:00'),
(46,'Avery','Demo 046','0000000046','customer46@example.invalid','Demo Lane 46','Colombo','Western','2026-11-27 08:00:00'),
(47,'Taylor','Demo 047','0000000047','customer47@example.invalid','Demo Lane 47','Gampaha','Western','2026-11-27 08:00:00'),
(48,'Taylor','Demo 048','0000000048','customer48@example.invalid','Demo Lane 48','Negombo','Western','2026-11-27 08:00:00'),
(49,'Jamie','Demo 049','0000000049','customer49@example.invalid','Demo Lane 49','Colombo','Western','2026-11-28 08:00:00'),
(50,'Riley','Demo 050','0000000050','customer50@example.invalid','Demo Lane 50','Negombo','Western','2026-11-28 08:00:00'),
(51,'Avery','Demo 051','0000000051','customer51@example.invalid','Demo Lane 51','Kelaniya','Western','2026-11-28 08:00:00'),
(52,'Riley','Demo 052','0000000052','customer52@example.invalid','Demo Lane 52','Negombo','Western','2026-11-28 08:00:00'),
(53,'Avery','Demo 053','0000000053','customer53@example.invalid','Demo Lane 53','Kelaniya','Western','2026-11-28 08:00:00'),
(54,'Morgan','Demo 054','0000000054','customer54@example.invalid','Demo Lane 54','Kandy','Western','2026-11-28 08:00:00'),
(55,'Taylor','Demo 055','0000000055','customer55@example.invalid','Demo Lane 55','Kandy','Western','2026-11-29 08:00:00'),
(56,'Jamie','Demo 056','0000000056','customer56@example.invalid','Demo Lane 56','Kelaniya','Western','2026-11-29 08:00:00'),
(57,'Cameron','Demo 057','0000000057','customer57@example.invalid','Demo Lane 57','Colombo','Western','2026-11-29 08:00:00'),
(58,'Robin','Demo 058','0000000058','customer58@example.invalid','Demo Lane 58','Kelaniya','Western','2026-11-29 08:00:00'),
(59,'Alex','Demo 059','0000000059','customer59@example.invalid','Demo Lane 59','Negombo','Western','2026-11-29 08:00:00'),
(60,'Morgan','Demo 060','0000000060','customer60@example.invalid','Demo Lane 60','Colombo','Western','2026-11-29 08:00:00'),
(61,'Alex','Demo 061','0000000061','customer61@example.invalid','Demo Lane 61','Kandy','Western','2026-11-30 08:00:00'),
(62,'Alex','Demo 062','0000000062','customer62@example.invalid','Demo Lane 62','Kelaniya','Western','2026-11-30 08:00:00'),
(63,'Jordan','Demo 063','0000000063','customer63@example.invalid','Demo Lane 63','Negombo','Western','2026-11-30 08:00:00'),
(64,'Casey','Demo 064','0000000064','customer64@example.invalid','Demo Lane 64','Negombo','Western','2026-11-30 08:00:00'),
(65,'Jordan','Demo 065','0000000065','customer65@example.invalid','Demo Lane 65','Kelaniya','Western','2026-11-30 08:00:00'),
(66,'Taylor','Demo 066','0000000066','customer66@example.invalid','Demo Lane 66','Kadawatha','Western','2026-11-30 08:00:00'),
(67,'Jordan','Demo 067','0000000067','customer67@example.invalid','Demo Lane 67','Kandy','Western','2026-12-01 08:00:00'),
(68,'Casey','Demo 068','0000000068','customer68@example.invalid','Demo Lane 68','Colombo','Western','2026-12-01 08:00:00'),
(69,'Cameron','Demo 069','0000000069','customer69@example.invalid','Demo Lane 69','Negombo','Western','2026-12-01 08:00:00'),
(70,'Riley','Demo 070','0000000070','customer70@example.invalid','Demo Lane 70','Kandy','Western','2026-12-01 08:00:00'),
(71,'Morgan','Demo 071','0000000071','customer71@example.invalid','Demo Lane 71','Negombo','Western','2026-12-01 08:00:00'),
(72,'Robin','Demo 072','0000000072','customer72@example.invalid','Demo Lane 72','Gampaha','Western','2026-12-01 08:00:00'),
(73,'Taylor','Demo 073','0000000073','customer73@example.invalid','Demo Lane 73','Kelaniya','Western','2026-12-02 08:00:00'),
(74,'Jamie','Demo 074','0000000074','customer74@example.invalid','Demo Lane 74','Kadawatha','Western','2026-12-02 08:00:00'),
(75,'Casey','Demo 075','0000000075','customer75@example.invalid','Demo Lane 75','Colombo','Western','2026-12-02 08:00:00'),
(76,'Robin','Demo 076','0000000076','customer76@example.invalid','Demo Lane 76','Negombo','Western','2026-12-02 08:00:00'),
(77,'Jordan','Demo 077','0000000077','customer77@example.invalid','Demo Lane 77','Kandy','Western','2026-12-02 08:00:00'),
(78,'Casey','Demo 078','0000000078','customer78@example.invalid','Demo Lane 78','Negombo','Western','2026-12-02 08:00:00'),
(79,'Riley','Demo 079','0000000079','customer79@example.invalid','Demo Lane 79','Colombo','Western','2026-12-03 08:00:00'),
(80,'Avery','Demo 080','0000000080','customer80@example.invalid','Demo Lane 80','Kelaniya','Western','2026-12-03 08:00:00'),
(81,'Alex','Demo 081','0000000081','customer81@example.invalid','Demo Lane 81','Kadawatha','Western','2026-12-03 08:00:00'),
(82,'Jamie','Demo 082','0000000082','customer82@example.invalid','Demo Lane 82','Kelaniya','Western','2026-12-03 08:00:00'),
(83,'Morgan','Demo 083','0000000083','customer83@example.invalid','Demo Lane 83','Colombo','Western','2026-12-03 08:00:00'),
(84,'Taylor','Demo 084','0000000084','customer84@example.invalid','Demo Lane 84','Gampaha','Western','2026-12-03 08:00:00');
INSERT INTO `mst_items` (`id`,`code`,`name`,`category_id`,`brand_id`,`warranty_id`,`cost`,`selling`,`weight`,`is_selling_flex`,`is_serial`,`type`,`is_bom`,`reorder_level`,`created_at`) VALUES
(1,'DEMO0001','A4 Photo Paper',1,2,NULL,30,60,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(2,'DEMO0002','A4 Frame',2,3,NULL,350,650,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(3,'DEMO0003','Clear Sleeve',3,1,NULL,40,80,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(4,'DEMO0004','A3 Photo Paper',1,2,NULL,65,120,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(5,'DEMO0005','A3 Frame',2,3,NULL,680,1200,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(6,'DEMO0006','Gift Box',3,1,NULL,160,320,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(7,'DEMO0007','USB Cable',4,4,2,450,850,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(8,'DEMO0008','Wireless Mouse',4,4,2,1400,2200,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(9,'DEMO0009','Keyboard',4,4,2,2100,3200,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(10,'DEMO0010','SSD 256GB',5,4,4,6700,8900,0.3,0,1,'P',0,12,'2026-11-20 08:00:00'),
(11,'DEMO0011','SSD 512GB',5,4,4,10500,13900,0.3,0,1,'P',0,12,'2026-11-20 08:00:00'),
(12,'DEMO0012','USB Flash Drive',5,4,NULL,900,1500,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(13,'DEMO0013','Cleaning Service',6,1,NULL,0,1500,0,1,0,'S',0,NULL,'2026-11-20 08:00:00'),
(14,'DEMO0014','Laptop Diagnostics',6,1,NULL,0,2500,0,1,0,'S',0,NULL,'2026-11-20 08:00:00'),
(15,'DEMO0015','Software Setup',6,1,NULL,0,3200,0,1,0,'S',0,NULL,'2026-11-20 08:00:00'),
(16,'DEMO0016','A4 Framed Print',7,1,NULL,0,1250,0.3,0,0,'P',1,NULL,'2026-11-20 08:00:00'),
(17,'DEMO0017','A3 Framed Print',7,1,NULL,0,2400,0.3,0,0,'P',1,NULL,'2026-11-20 08:00:00'),
(18,'DEMO0018','Double Frame Gift',7,1,NULL,0,2800,0.3,0,0,'P',1,NULL,'2026-11-20 08:00:00'),
(19,'DEMO0019','Premium Photo Gift',7,1,NULL,0,4200,0.3,0,0,'P',1,NULL,'2026-11-20 08:00:00'),
(20,'DEMO0020','Desk Notebook',8,1,NULL,200,400,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(21,'DEMO0021','Mouse Pad',4,4,2,250,550,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(22,'DEMO0022','Photo Display Kit',7,1,NULL,0,1900,0.3,0,0,'P',1,NULL,'2026-11-20 08:00:00'),
(23,'DEMO0023','HDMI Cable',4,4,2,650,1200,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(24,'DEMO0024','USB Hub',4,4,2,1300,2300,0.3,0,0,'P',0,12,'2026-11-20 08:00:00'),
(25,'DEMO0025','Printer Setup',6,1,NULL,0,2200,0,1,0,'S',0,NULL,'2026-11-20 08:00:00');
INSERT INTO `mst_items_bom` (`id`,`parent_item_id`,`material_item_id`,`quantity`) VALUES
(1,16,1,1),
(2,16,2,1),
(3,16,3,0.5),
(4,17,4,1),
(5,17,5,1),
(6,17,3,1),
(7,18,1,2),
(8,18,2,2),
(9,18,6,1),
(10,18,3,1),
(11,19,4,2),
(12,19,5,2),
(13,19,6,1),
(14,22,1,2),
(15,22,2,1),
(16,22,3,1.5),
(17,22,6,1);
INSERT INTO `mst_courier` (`id`,`name`,`code`,`first_kg_cost`,`additional_kg_cost`,`created_at`,`state`) VALUES
(1,'Demo Courier (offline)','DEMO',350,150,'2026-11-20 08:00:00',0);
INSERT INTO `adj_header` (`id`,`type`,`reason`,`date`,`created_at`) VALUES
(1,'OPENING_STOCK','Synthetic opening inventory','2026-11-20','2026-11-20 08:00:00'),
(2,'DAMAGE','Demo damaged stock','2026-11-20','2026-11-20 08:00:00'),
(3,'DAMAGE','Demo damaged stock','2026-11-23','2026-11-23 08:00:00'),
(4,'DAMAGE','Demo damaged stock','2026-11-26','2026-11-26 08:00:00'),
(5,'DAMAGE','Demo damaged stock','2026-11-29','2026-11-29 08:00:00'),
(6,'DAMAGE','Demo damaged stock','2026-12-02','2026-12-02 08:00:00');
INSERT INTO `adj_details` (`id`,`header_id`,`type`,`item_id`,`quantity`,`note`,`created_at`) VALUES
(1,1,'P',1,500,'Demo opening inventory','2026-11-20 08:00:00'),
(2,1,'P',2,500,'Demo opening inventory','2026-11-20 08:00:00'),
(3,1,'P',3,500,'Demo opening inventory','2026-11-20 08:00:00'),
(4,1,'P',4,500,'Demo opening inventory','2026-11-20 08:00:00'),
(5,1,'P',5,500,'Demo opening inventory','2026-11-20 08:00:00'),
(6,1,'P',6,500,'Demo opening inventory','2026-11-20 08:00:00'),
(7,1,'P',7,180,'Demo opening inventory','2026-11-20 08:00:00'),
(8,1,'P',8,180,'Demo opening inventory','2026-11-20 08:00:00'),
(9,1,'P',9,180,'Demo opening inventory','2026-11-20 08:00:00'),
(10,1,'P',10,80,'Demo opening inventory','2026-11-20 08:00:00'),
(11,1,'P',11,80,'Demo opening inventory','2026-11-20 08:00:00'),
(12,1,'P',12,180,'Demo opening inventory','2026-11-20 08:00:00'),
(13,1,'P',20,180,'Demo opening inventory','2026-11-20 08:00:00'),
(14,1,'P',21,180,'Demo opening inventory','2026-11-20 08:00:00'),
(15,1,'P',23,180,'Demo opening inventory','2026-11-20 08:00:00'),
(16,1,'P',24,180,'Demo opening inventory','2026-11-20 08:00:00'),
(17,2,'M',4,2,'Demo damage','2026-11-20 08:00:00'),
(18,3,'M',3,2,'Demo damage','2026-11-23 08:00:00'),
(19,4,'M',8,2,'Demo damage','2026-11-26 08:00:00'),
(20,5,'M',6,2,'Demo damage','2026-11-29 08:00:00'),
(21,6,'M',7,2,'Demo damage','2026-12-02 08:00:00');
INSERT INTO `grn_header` (`id`,`supplier_id`,`po_id`,`invoice_no`,`total`,`date`,`created_at`) VALUES
(1,5,0,'DG0000',142340,'2026-11-20','2026-11-20 08:00:00'),
(2,8,0,'DG0002',23835,'2026-11-22','2026-11-22 08:00:00'),
(3,1,0,'DG0004',30360,'2026-11-24','2026-11-24 08:00:00'),
(4,2,0,'DG0006',132810,'2026-11-26','2026-11-26 08:00:00'),
(5,7,0,'DG0008',142950,'2026-11-28','2026-11-28 08:00:00'),
(6,7,0,'DG0010',72610,'2026-11-30','2026-11-30 08:00:00'),
(7,3,0,'DG0012',66000,'2026-12-02','2026-12-02 08:00:00');
INSERT INTO `grn_details` (`id`,`header_id`,`item_id`,`quantity`,`unit_cost`,`line_total`,`created_at`) VALUES
(1,1,6,26,160,4160,'2026-11-20 08:00:00'),
(2,1,3,42,40,1680,'2026-11-20 08:00:00'),
(3,1,8,36,1400,50400,'2026-11-20 08:00:00'),
(4,1,9,41,2100,86100,'2026-11-20 08:00:00'),
(5,2,7,14,450,6300,'2026-11-22 08:00:00'),
(6,2,4,23,65,1495,'2026-11-22 08:00:00'),
(7,2,20,19,200,3800,'2026-11-22 08:00:00'),
(8,2,5,18,680,12240,'2026-11-22 08:00:00'),
(9,3,4,12,65,780,'2026-11-24 08:00:00'),
(10,3,5,27,680,18360,'2026-11-24 08:00:00'),
(11,3,12,12,900,10800,'2026-11-24 08:00:00'),
(12,3,1,14,30,420,'2026-11-24 08:00:00'),
(13,4,5,41,680,27880,'2026-11-26 08:00:00'),
(14,4,9,44,2100,92400,'2026-11-26 08:00:00'),
(15,4,3,42,40,1680,'2026-11-26 08:00:00'),
(16,4,2,31,350,10850,'2026-11-26 08:00:00'),
(17,5,8,44,1400,61600,'2026-11-28 08:00:00'),
(18,5,9,28,2100,58800,'2026-11-28 08:00:00'),
(19,5,7,27,450,12150,'2026-11-28 08:00:00'),
(20,5,23,16,650,10400,'2026-11-28 08:00:00'),
(21,6,6,21,160,3360,'2026-11-30 08:00:00'),
(22,6,12,36,900,32400,'2026-11-30 08:00:00'),
(23,6,2,31,350,10850,'2026-11-30 08:00:00'),
(24,6,24,20,1300,26000,'2026-11-30 08:00:00'),
(25,7,20,25,200,5000,'2026-12-02 08:00:00'),
(26,7,1,20,30,600,'2026-12-02 08:00:00'),
(27,7,24,43,1300,55900,'2026-12-02 08:00:00'),
(28,7,21,18,250,4500,'2026-12-02 08:00:00');
INSERT INTO `job_header` (`id`,`customer_id`,`gross`,`discount`,`net`,`invoice_id`,`start`,`finish`,`created_at`,`updated_at`,`state`,`payment_state`,`job_no`,`warranty`) VALUES
(1,6,2800,100,2700,15,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',3,'PARTIAL','JOB-2611-000001',0),
(2,1,15300,0,15300,16,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',3,'UNPAID','JOB-2611-000002',0),
(3,3,1700,0,1700,NULL,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',2,'PARTIAL','JOB-2611-000003',0),
(4,1,10600,0,10600,NULL,NULL,NULL,'2026-11-20 09:00:00','2026-11-20 14:00:00',4,'UNPAID','JOB-2611-000004',0),
(5,12,850,100,750,32,'2026-11-21 09:00:00','2026-11-21 10:00:00','2026-11-21 09:00:00','2026-11-21 11:00:00',3,'PARTIAL','JOB-2611-000005',0),
(6,8,2750,0,2750,33,'2026-11-21 09:00:00','2026-11-21 10:00:00','2026-11-21 09:00:00','2026-11-21 11:00:00',3,'UNPAID','JOB-2611-000006',0),
(7,8,8900,0,8900,NULL,NULL,NULL,'2026-11-21 09:00:00',NULL,0,'PARTIAL','JOB-2611-000007',0),
(8,3,13100,0,13100,NULL,'2026-11-21 09:00:00',NULL,'2026-11-21 09:00:00','2026-11-21 11:00:00',1,'UNPAID','JOB-2611-000008',0),
(9,2,3200,100,3100,50,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',3,'PARTIAL','JOB-2611-000009',0),
(10,6,5700,0,5700,51,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',3,'UNPAID','JOB-2611-000010',0),
(11,8,8900,0,8900,NULL,'2026-11-22 09:00:00',NULL,'2026-11-22 09:00:00','2026-11-22 11:00:00',1,'PARTIAL','JOB-2611-000011',0),
(12,6,6400,0,6400,NULL,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',2,'UNPAID','JOB-2611-000012',0),
(13,14,1250,100,1150,67,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',3,'PARTIAL','JOB-2611-000013',0),
(14,5,8600,0,8600,68,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',3,'UNPAID','JOB-2611-000014',0),
(15,1,3200,0,3200,NULL,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',2,'PARTIAL','JOB-2611-000015',0),
(16,10,13200,0,13200,NULL,NULL,NULL,'2026-11-23 09:00:00',NULL,0,'UNPAID','JOB-2611-000016',0),
(17,22,3800,100,3700,85,'2026-11-24 09:00:00','2026-11-24 10:00:00','2026-11-24 09:00:00','2026-11-24 11:00:00',3,'PARTIAL','JOB-2611-000017',0),
(18,21,5000,0,5000,86,'2026-11-24 09:00:00','2026-11-24 10:00:00','2026-11-24 09:00:00','2026-11-24 11:00:00',3,'UNPAID','JOB-2611-000018',0),
(19,24,1700,0,1700,NULL,NULL,NULL,'2026-11-24 09:00:00',NULL,0,'PARTIAL','JOB-2611-000019',0),
(20,22,5000,0,5000,NULL,'2026-11-24 09:00:00',NULL,'2026-11-24 09:00:00','2026-11-24 11:00:00',1,'UNPAID','JOB-2611-000020',0),
(21,14,2400,100,2300,102,'2026-11-25 09:00:00','2026-11-25 10:00:00','2026-11-25 09:00:00','2026-11-25 11:00:00',3,'PARTIAL','JOB-2611-000021',0),
(22,27,10200,0,10200,103,'2026-11-25 09:00:00','2026-11-25 10:00:00','2026-11-25 09:00:00','2026-11-25 11:00:00',3,'UNPAID','JOB-2611-000022',0),
(23,28,2500,0,2500,NULL,'2026-11-25 09:00:00',NULL,'2026-11-25 09:00:00','2026-11-25 11:00:00',1,'PARTIAL','JOB-2611-000023',0),
(24,11,5200,0,5200,NULL,NULL,NULL,'2026-11-25 09:00:00','2026-11-25 14:00:00',4,'UNPAID','JOB-2611-000024',0),
(25,4,3200,100,3100,120,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',3,'PARTIAL','JOB-2611-000025',0),
(26,11,6700,0,6700,121,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',3,'UNPAID','JOB-2611-000026',0),
(27,33,4800,0,4800,NULL,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',2,'PARTIAL','JOB-2611-000027',0),
(28,15,4400,0,4400,NULL,NULL,NULL,'2026-11-26 09:00:00',NULL,0,'UNPAID','JOB-2611-000028',0),
(29,48,6400,100,6300,137,'2026-11-27 09:00:00','2026-11-27 10:00:00','2026-11-27 09:00:00','2026-11-27 11:00:00',3,'PARTIAL','JOB-2611-000029',0),
(30,47,9750,0,9750,138,'2026-11-27 09:00:00','2026-11-27 10:00:00','2026-11-27 09:00:00','2026-11-27 11:00:00',3,'UNPAID','JOB-2611-000030',0),
(31,36,2500,0,2500,NULL,NULL,NULL,'2026-11-27 09:00:00',NULL,0,'PARTIAL','JOB-2611-000031',0),
(32,3,4100,0,4100,NULL,'2026-11-27 09:00:00',NULL,'2026-11-27 09:00:00','2026-11-27 11:00:00',1,'UNPAID','JOB-2611-000032',0),
(33,5,1500,100,1400,155,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',3,'PARTIAL','JOB-2611-000033',0),
(34,51,3650,0,3650,156,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',3,'UNPAID','JOB-2611-000034',0),
(35,12,2500,0,2500,NULL,'2026-11-28 09:00:00',NULL,'2026-11-28 09:00:00','2026-11-28 11:00:00',1,'PARTIAL','JOB-2611-000035',0),
(36,37,5000,0,5000,NULL,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',2,'UNPAID','JOB-2611-000036',0),
(37,12,6400,100,6300,172,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',3,'PARTIAL','JOB-2611-000037',0),
(38,51,5900,0,5900,173,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',3,'UNPAID','JOB-2611-000038',0),
(39,4,3200,0,3200,NULL,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',2,'PARTIAL','JOB-2611-000039',0),
(40,30,6900,0,6900,NULL,NULL,NULL,'2026-11-29 09:00:00',NULL,0,'UNPAID','JOB-2611-000040',0),
(41,34,5600,100,5500,190,'2026-11-30 09:00:00','2026-11-30 10:00:00','2026-11-30 09:00:00','2026-11-30 11:00:00',3,'PARTIAL','JOB-2611-000041',0),
(42,24,8600,0,8600,191,'2026-11-30 09:00:00','2026-11-30 10:00:00','2026-11-30 09:00:00','2026-11-30 11:00:00',3,'UNPAID','JOB-2611-000042',0),
(43,60,3000,0,3000,NULL,NULL,NULL,'2026-11-30 09:00:00',NULL,0,'PARTIAL','JOB-2611-000043',0),
(44,16,4300,0,4300,NULL,NULL,NULL,'2026-11-30 09:00:00','2026-11-30 14:00:00',4,'UNPAID','JOB-2611-000044',0),
(45,56,3000,100,2900,207,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',3,'PARTIAL','JOB-2612-000045',0),
(46,20,7800,0,7800,208,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',3,'UNPAID','JOB-2612-000046',0),
(47,62,1700,0,1700,NULL,'2026-12-01 09:00:00',NULL,'2026-12-01 09:00:00','2026-12-01 11:00:00',1,'PARTIAL','JOB-2612-000047',0),
(48,27,2950,0,2950,NULL,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',2,'UNPAID','JOB-2612-000048',0),
(49,16,8900,100,8800,225,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',3,'PARTIAL','JOB-2612-000049',0),
(50,51,15300,0,15300,226,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',3,'UNPAID','JOB-2612-000050',0),
(51,6,8900,0,8900,NULL,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',2,'PARTIAL','JOB-2612-000051',0),
(52,76,12700,0,12700,NULL,NULL,NULL,'2026-12-02 09:00:00',NULL,0,'UNPAID','JOB-2612-000052',0),
(53,45,5600,100,5500,NULL,'2026-12-03 09:00:00',NULL,'2026-12-03 09:00:00','2026-12-03 11:00:00',1,'PARTIAL','JOB-2612-000053',0),
(54,23,8800,0,8800,NULL,'2026-12-03 09:00:00','2026-12-03 10:00:00','2026-12-03 09:00:00','2026-12-03 11:00:00',2,'UNPAID','JOB-2612-000054',0),
(55,71,4400,0,4400,NULL,NULL,NULL,'2026-12-03 09:00:00',NULL,0,'PARTIAL','JOB-2612-000055',0),
(56,20,5650,0,5650,NULL,'2026-12-03 09:00:00',NULL,'2026-12-03 09:00:00','2026-12-03 11:00:00',1,'UNPAID','JOB-2612-000056',0);
INSERT INTO `job_details` (`id`,`header_id`,`category_id`,`brand_id`,`model`,`serial`,`problem`,`created_at`) VALUES
(1,1,6,4,'Demo Device 1','JOBDEV00001','Display setup','2026-11-20 09:00:00'),
(2,2,6,4,'Demo Device 2','JOBDEV00002','Diagnostic inspection','2026-11-20 09:00:00'),
(3,3,6,4,'Demo Device 3','JOBDEV00003','Install replacement part','2026-11-20 09:00:00'),
(4,4,6,4,'Demo Device 4','JOBDEV00004','Install replacement part','2026-11-20 09:00:00'),
(5,5,6,4,'Demo Device 5','JOBDEV00005','Display setup','2026-11-21 09:00:00'),
(6,6,6,4,'Demo Device 6','JOBDEV00006','Display setup','2026-11-21 09:00:00'),
(7,7,6,4,'Demo Device 7','JOBDEV00007','Diagnostic inspection','2026-11-21 09:00:00'),
(8,8,6,4,'Demo Device 8','JOBDEV00008','Display setup','2026-11-21 09:00:00'),
(9,9,6,4,'Demo Device 9','JOBDEV00009','Routine cleaning','2026-11-22 09:00:00'),
(10,10,6,4,'Demo Device 10','JOBDEV00010','Display setup','2026-11-22 09:00:00'),
(11,11,6,4,'Demo Device 11','JOBDEV00011','Diagnostic inspection','2026-11-22 09:00:00'),
(12,12,6,4,'Demo Device 12','JOBDEV00012','Display setup','2026-11-22 09:00:00'),
(13,13,6,4,'Demo Device 13','JOBDEV00013','Display setup','2026-11-23 09:00:00'),
(14,14,6,4,'Demo Device 14','JOBDEV00014','Routine cleaning','2026-11-23 09:00:00'),
(15,15,6,4,'Demo Device 15','JOBDEV00015','Routine cleaning','2026-11-23 09:00:00'),
(16,16,6,4,'Demo Device 16','JOBDEV00016','Diagnostic inspection','2026-11-23 09:00:00'),
(17,17,6,4,'Demo Device 17','JOBDEV00017','Install replacement part','2026-11-24 09:00:00'),
(18,18,6,4,'Demo Device 18','JOBDEV00018','Install replacement part','2026-11-24 09:00:00'),
(19,19,6,4,'Demo Device 19','JOBDEV00019','Display setup','2026-11-24 09:00:00'),
(20,20,6,4,'Demo Device 20','JOBDEV00020','Install replacement part','2026-11-24 09:00:00'),
(21,21,6,4,'Demo Device 21','JOBDEV00021','Install replacement part','2026-11-25 09:00:00'),
(22,22,6,4,'Demo Device 22','JOBDEV00022','Install replacement part','2026-11-25 09:00:00'),
(23,23,6,4,'Demo Device 23','JOBDEV00023','Routine cleaning','2026-11-25 09:00:00'),
(24,24,6,4,'Demo Device 24','JOBDEV00024','Diagnostic inspection','2026-11-25 09:00:00'),
(25,25,6,4,'Demo Device 25','JOBDEV00025','Display setup','2026-11-26 09:00:00'),
(26,26,6,4,'Demo Device 26','JOBDEV00026','Install replacement part','2026-11-26 09:00:00'),
(27,27,6,4,'Demo Device 27','JOBDEV00027','Routine cleaning','2026-11-26 09:00:00'),
(28,28,6,4,'Demo Device 28','JOBDEV00028','Routine cleaning','2026-11-26 09:00:00'),
(29,29,6,4,'Demo Device 29','JOBDEV00029','Install replacement part','2026-11-27 09:00:00'),
(30,30,6,4,'Demo Device 30','JOBDEV00030','Install replacement part','2026-11-27 09:00:00'),
(31,31,6,4,'Demo Device 31','JOBDEV00031','Diagnostic inspection','2026-11-27 09:00:00'),
(32,32,6,4,'Demo Device 32','JOBDEV00032','Routine cleaning','2026-11-27 09:00:00'),
(33,33,6,4,'Demo Device 33','JOBDEV00033','Display setup','2026-11-28 09:00:00'),
(34,34,6,4,'Demo Device 34','JOBDEV00034','Routine cleaning','2026-11-28 09:00:00'),
(35,35,6,4,'Demo Device 35','JOBDEV00035','Diagnostic inspection','2026-11-28 09:00:00'),
(36,36,6,4,'Demo Device 36','JOBDEV00036','Display setup','2026-11-28 09:00:00'),
(37,37,6,4,'Demo Device 37','JOBDEV00037','Diagnostic inspection','2026-11-29 09:00:00'),
(38,38,6,4,'Demo Device 38','JOBDEV00038','Display setup','2026-11-29 09:00:00'),
(39,39,6,4,'Demo Device 39','JOBDEV00039','Routine cleaning','2026-11-29 09:00:00'),
(40,40,6,4,'Demo Device 40','JOBDEV00040','Diagnostic inspection','2026-11-29 09:00:00'),
(41,41,6,4,'Demo Device 41','JOBDEV00041','Diagnostic inspection','2026-11-30 09:00:00'),
(42,42,6,4,'Demo Device 42','JOBDEV00042','Routine cleaning','2026-11-30 09:00:00'),
(43,43,6,4,'Demo Device 43','JOBDEV00043','Install replacement part','2026-11-30 09:00:00'),
(44,44,6,4,'Demo Device 44','JOBDEV00044','Display setup','2026-11-30 09:00:00'),
(45,45,6,4,'Demo Device 45','JOBDEV00045','Routine cleaning','2026-12-01 09:00:00'),
(46,46,6,4,'Demo Device 46','JOBDEV00046','Routine cleaning','2026-12-01 09:00:00'),
(47,47,6,4,'Demo Device 47','JOBDEV00047','Install replacement part','2026-12-01 09:00:00'),
(48,48,6,4,'Demo Device 48','JOBDEV00048','Diagnostic inspection','2026-12-01 09:00:00'),
(49,49,6,4,'Demo Device 49','JOBDEV00049','Routine cleaning','2026-12-02 09:00:00'),
(50,50,6,4,'Demo Device 50','JOBDEV00050','Display setup','2026-12-02 09:00:00'),
(51,51,6,4,'Demo Device 51','JOBDEV00051','Diagnostic inspection','2026-12-02 09:00:00'),
(52,52,6,4,'Demo Device 52','JOBDEV00052','Install replacement part','2026-12-02 09:00:00'),
(53,53,6,4,'Demo Device 53','JOBDEV00053','Routine cleaning','2026-12-03 09:00:00'),
(54,54,6,4,'Demo Device 54','JOBDEV00054','Routine cleaning','2026-12-03 09:00:00'),
(55,55,6,4,'Demo Device 55','JOBDEV00055','Routine cleaning','2026-12-03 09:00:00'),
(56,56,6,4,'Demo Device 56','JOBDEV00056','Install replacement part','2026-12-03 09:00:00');
INSERT INTO `job_items` (`id`,`header_id`,`item_id`,`unit_cost`,`quantity`,`line_total`,`created_at`,`billing`,`unit_price`) VALUES
(1,1,18,960,1,2800,'2026-11-20 10:00:00','NORMAL',2800),
(2,2,15,0,2,6400,'2026-11-20 10:00:00','NORMAL',3200),
(3,2,10,6700,1,8900,'2026-11-20 10:00:00','NORMAL',8900),
(4,3,7,450,2,1700,'2026-11-20 10:00:00','NORMAL',850),
(5,5,7,450,1,850,'2026-11-21 10:00:00','NORMAL',850),
(6,6,7,450,1,850,'2026-11-21 10:00:00','NORMAL',850),
(7,6,22,630.0,1,1900,'2026-11-21 10:00:00','NORMAL',1900),
(8,7,10,6700,1,8900,'2026-11-21 10:00:00','NORMAL',8900),
(9,8,10,6700,1,8900,'2026-11-21 10:00:00','NORMAL',8900),
(10,8,19,1650,1,4200,'2026-11-21 10:00:00','NORMAL',4200),
(11,9,15,0,1,3200,'2026-11-22 10:00:00','NORMAL',3200),
(12,10,14,0,1,2500,'2026-11-22 10:00:00','NORMAL',2500),
(13,10,15,0,1,3200,'2026-11-22 10:00:00','NORMAL',3200),
(14,11,10,6700,1,8900,'2026-11-22 10:00:00','NORMAL',8900),
(15,12,19,1650,1,4200,'2026-11-22 10:00:00','NORMAL',4200),
(16,12,8,1400,1,2200,'2026-11-22 10:00:00','NORMAL',2200),
(17,13,16,400.0,1,1250,'2026-11-23 10:00:00','NORMAL',1250),
(18,14,22,630.0,2,3800,'2026-11-23 10:00:00','NORMAL',1900),
(19,14,17,785,2,4800,'2026-11-23 10:00:00','NORMAL',2400),
(20,15,15,0,1,3200,'2026-11-23 10:00:00','NORMAL',3200),
(21,16,19,1650,2,8400,'2026-11-23 10:00:00','NORMAL',4200),
(22,16,17,785,2,4800,'2026-11-23 10:00:00','NORMAL',2400),
(23,17,22,630.0,2,3800,'2026-11-24 10:00:00','NORMAL',1900),
(24,18,14,0,1,2500,'2026-11-24 10:00:00','NORMAL',2500),
(25,18,16,400.0,2,2500,'2026-11-24 10:00:00','NORMAL',1250),
(26,19,7,450,2,1700,'2026-11-24 10:00:00','NORMAL',850),
(27,20,8,1400,1,2200,'2026-11-24 10:00:00','NORMAL',2200),
(28,20,18,960,1,2800,'2026-11-24 10:00:00','NORMAL',2800),
(29,21,17,785,1,2400,'2026-11-25 10:00:00','NORMAL',2400),
(30,22,15,0,2,6400,'2026-11-25 10:00:00','NORMAL',3200),
(31,22,22,630.0,2,3800,'2026-11-25 10:00:00','NORMAL',1900),
(32,23,14,0,1,2500,'2026-11-25 10:00:00','NORMAL',2500),
(33,25,15,0,1,3200,'2026-11-26 10:00:00','NORMAL',3200),
(34,26,19,1650,1,4200,'2026-11-26 10:00:00','NORMAL',4200),
(35,26,16,400.0,2,2500,'2026-11-26 10:00:00','NORMAL',1250),
(36,27,17,785,2,4800,'2026-11-26 10:00:00','NORMAL',2400),
(37,28,14,0,1,2500,'2026-11-26 10:00:00','NORMAL',2500),
(38,28,22,630.0,1,1900,'2026-11-26 10:00:00','NORMAL',1900),
(39,29,15,0,2,6400,'2026-11-27 10:00:00','NORMAL',3200),
(40,30,7,450,1,850,'2026-11-27 10:00:00','NORMAL',850),
(41,30,10,6700,1,8900,'2026-11-27 10:00:00','NORMAL',8900),
(42,31,16,400.0,2,2500,'2026-11-27 10:00:00','NORMAL',1250),
(43,32,8,1400,1,2200,'2026-11-27 10:00:00','NORMAL',2200),
(44,32,22,630.0,1,1900,'2026-11-27 10:00:00','NORMAL',1900),
(45,33,13,0,1,1500,'2026-11-28 10:00:00','NORMAL',1500),
(46,34,17,785,1,2400,'2026-11-28 10:00:00','NORMAL',2400),
(47,34,16,400.0,1,1250,'2026-11-28 10:00:00','NORMAL',1250),
(48,35,14,0,1,2500,'2026-11-28 10:00:00','NORMAL',2500),
(49,36,16,400.0,2,2500,'2026-11-28 10:00:00','NORMAL',1250),
(50,36,14,0,1,2500,'2026-11-28 10:00:00','NORMAL',2500),
(51,37,15,0,2,6400,'2026-11-29 10:00:00','NORMAL',3200),
(52,38,7,450,2,1700,'2026-11-29 10:00:00','NORMAL',850),
(53,38,19,1650,1,4200,'2026-11-29 10:00:00','NORMAL',4200),
(54,39,15,0,1,3200,'2026-11-29 10:00:00','NORMAL',3200),
(55,40,14,0,1,2500,'2026-11-29 10:00:00','NORMAL',2500),
(56,40,8,1400,2,4400,'2026-11-29 10:00:00','NORMAL',2200),
(57,41,18,960,2,5600,'2026-11-30 10:00:00','NORMAL',2800),
(58,42,22,630.0,2,3800,'2026-11-30 10:00:00','NORMAL',1900),
(59,42,17,785,2,4800,'2026-11-30 10:00:00','NORMAL',2400),
(60,43,13,0,2,3000,'2026-11-30 10:00:00','NORMAL',1500),
(61,45,13,0,2,3000,'2026-12-01 10:00:00','NORMAL',1500),
(62,46,18,960,1,2800,'2026-12-01 10:00:00','NORMAL',2800),
(63,46,14,0,2,5000,'2026-12-01 10:00:00','NORMAL',2500),
(64,47,7,450,2,1700,'2026-12-01 10:00:00','NORMAL',850),
(65,48,16,400.0,1,1250,'2026-12-01 10:00:00','NORMAL',1250),
(66,48,7,450,2,1700,'2026-12-01 10:00:00','NORMAL',850),
(67,49,10,6700,1,8900,'2026-12-02 10:00:00','NORMAL',8900),
(68,50,15,0,2,6400,'2026-12-02 10:00:00','NORMAL',3200),
(69,50,10,6700,1,8900,'2026-12-02 10:00:00','NORMAL',8900),
(70,51,10,6700,1,8900,'2026-12-02 10:00:00','NORMAL',8900),
(71,52,10,6700,1,8900,'2026-12-02 10:00:00','NORMAL',8900),
(72,52,22,630.0,2,3800,'2026-12-02 10:00:00','NORMAL',1900),
(73,53,18,960,2,5600,'2026-12-03 10:00:00','NORMAL',2800),
(74,54,18,960,2,5600,'2026-12-03 10:00:00','NORMAL',2800),
(75,54,15,0,1,3200,'2026-12-03 10:00:00','NORMAL',3200),
(76,55,8,1400,2,4400,'2026-12-03 10:00:00','NORMAL',2200),
(77,56,8,1400,2,4400,'2026-12-03 10:00:00','NORMAL',2200),
(78,56,16,400.0,1,1250,'2026-12-03 10:00:00','NORMAL',1250);
INSERT INTO `ord_header` (`id`,`customer_id`,`gross`,`discount`,`net`,`invoice_id`,`start`,`finish`,`created_at`,`updated_at`,`state`,`payment_state`,`ord_no`,`type`,`delivery`,`free_delivery`,`user_id`) VALUES
(1,6,4600,100,4500,17,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',3,'PARTIAL','ORD-2611-000001','POS',1,0,2),
(2,3,3900,0,3900,18,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',3,'UNPAID','ORD-2611-000002','POS',0,0,1),
(3,1,2400,0,2400,NULL,'2026-11-20 09:00:00','2026-11-20 10:00:00','2026-11-20 09:00:00','2026-11-20 11:00:00',2,'PARTIAL','ORD-2611-000003','POS',0,0,2),
(4,4,7200,0,7200,NULL,NULL,NULL,'2026-11-20 09:00:00','2026-11-20 14:00:00',4,'UNPAID','ORD-2611-000004','POS',0,0,3),
(5,4,4400,100,4300,34,'2026-11-21 09:00:00','2026-11-21 10:00:00','2026-11-21 09:00:00','2026-11-21 11:00:00',3,'PARTIAL','ORD-2611-000005','POS',1,0,2),
(6,5,9900,0,9900,35,'2026-11-21 09:00:00','2026-11-21 10:00:00','2026-11-21 09:00:00','2026-11-21 11:00:00',3,'UNPAID','ORD-2611-000006','POS',0,0,1),
(7,3,1250,0,1250,NULL,NULL,NULL,'2026-11-21 09:00:00',NULL,0,'PARTIAL','ORD-2611-000007','POS',0,0,1),
(8,5,10150,0,10150,NULL,'2026-11-21 09:00:00',NULL,'2026-11-21 09:00:00','2026-11-21 11:00:00',1,'UNPAID','ORD-2611-000008','POS',0,0,1),
(9,9,2300,100,2200,52,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',3,'PARTIAL','ORD-2611-000009','POS',1,0,2),
(10,14,5450,0,5450,53,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',3,'UNPAID','ORD-2611-000010','POS',0,0,3),
(11,18,3000,0,3000,NULL,'2026-11-22 09:00:00',NULL,'2026-11-22 09:00:00','2026-11-22 11:00:00',1,'PARTIAL','ORD-2611-000011','POS',0,0,3),
(12,17,3250,0,3250,NULL,'2026-11-22 09:00:00','2026-11-22 10:00:00','2026-11-22 09:00:00','2026-11-22 11:00:00',2,'UNPAID','ORD-2611-000012','POS',0,0,3),
(13,24,3000,100,2900,69,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',3,'PARTIAL','ORD-2611-000013','POS',1,0,2),
(14,6,5300,0,5300,70,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',3,'UNPAID','ORD-2611-000014','POS',0,0,2),
(15,6,2800,0,2800,NULL,'2026-11-23 09:00:00','2026-11-23 10:00:00','2026-11-23 09:00:00','2026-11-23 11:00:00',2,'PARTIAL','ORD-2611-000015','POS',0,0,1),
(16,4,5600,0,5600,NULL,NULL,NULL,'2026-11-23 09:00:00',NULL,0,'UNPAID','ORD-2611-000016','POS',0,0,2),
(17,26,2400,100,2300,87,'2026-11-24 09:00:00','2026-11-24 10:00:00','2026-11-24 09:00:00','2026-11-24 11:00:00',3,'PARTIAL','ORD-2611-000017','POS',1,0,2),
(18,30,6000,0,6000,88,'2026-11-24 09:00:00','2026-11-24 10:00:00','2026-11-24 09:00:00','2026-11-24 11:00:00',3,'UNPAID','ORD-2611-000018','POS',0,0,3),
(19,5,3200,0,3200,NULL,NULL,NULL,'2026-11-24 09:00:00',NULL,0,'PARTIAL','ORD-2611-000019','POS',0,0,3),
(20,1,7100,0,7100,NULL,'2026-11-24 09:00:00',NULL,'2026-11-24 09:00:00','2026-11-24 11:00:00',1,'UNPAID','ORD-2611-000020','POS',0,0,1),
(21,10,1200,100,1100,104,'2026-11-25 09:00:00','2026-11-25 10:00:00','2026-11-25 09:00:00','2026-11-25 11:00:00',3,'PARTIAL','ORD-2611-000021','POS',1,0,3),
(22,10,11200,0,11200,105,'2026-11-25 09:00:00','2026-11-25 10:00:00','2026-11-25 09:00:00','2026-11-25 11:00:00',3,'UNPAID','ORD-2611-000022','POS',0,0,1),
(23,17,8400,0,8400,NULL,'2026-11-25 09:00:00',NULL,'2026-11-25 09:00:00','2026-11-25 11:00:00',1,'PARTIAL','ORD-2611-000023','POS',0,0,2),
(24,4,6500,0,6500,NULL,NULL,NULL,'2026-11-25 09:00:00','2026-11-25 14:00:00',4,'UNPAID','ORD-2611-000024','POS',0,0,3),
(25,39,1250,100,1150,122,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',3,'PARTIAL','ORD-2611-000025','POS',1,0,2),
(26,36,8200,0,8200,123,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',3,'UNPAID','ORD-2611-000026','POS',0,0,2),
(27,33,4200,0,4200,NULL,'2026-11-26 09:00:00','2026-11-26 10:00:00','2026-11-26 09:00:00','2026-11-26 11:00:00',2,'PARTIAL','ORD-2611-000027','POS',0,0,1),
(28,33,3250,0,3250,NULL,NULL,NULL,'2026-11-26 09:00:00',NULL,0,'UNPAID','ORD-2611-000028','POS',0,0,1),
(29,1,4400,100,4300,139,'2026-11-27 09:00:00','2026-11-27 10:00:00','2026-11-27 09:00:00','2026-11-27 11:00:00',3,'PARTIAL','ORD-2611-000029','POS',1,0,3),
(30,19,2100,0,2100,140,'2026-11-27 09:00:00','2026-11-27 10:00:00','2026-11-27 09:00:00','2026-11-27 11:00:00',3,'UNPAID','ORD-2611-000030','POS',0,0,3),
(31,4,2300,0,2300,NULL,NULL,NULL,'2026-11-27 09:00:00',NULL,0,'PARTIAL','ORD-2611-000031','POS',0,0,3),
(32,9,6900,0,6900,NULL,'2026-11-27 09:00:00',NULL,'2026-11-27 09:00:00','2026-11-27 11:00:00',1,'UNPAID','ORD-2611-000032','POS',0,0,2),
(33,36,1700,100,1600,157,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',3,'PARTIAL','ORD-2611-000033','POS',1,0,2),
(34,30,4900,0,4900,158,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',3,'UNPAID','ORD-2611-000034','POS',0,0,2),
(35,21,4400,0,4400,NULL,'2026-11-28 09:00:00',NULL,'2026-11-28 09:00:00','2026-11-28 11:00:00',1,'PARTIAL','ORD-2611-000035','POS',0,0,3),
(36,54,8800,0,8800,NULL,'2026-11-28 09:00:00','2026-11-28 10:00:00','2026-11-28 09:00:00','2026-11-28 11:00:00',2,'UNPAID','ORD-2611-000036','POS',0,0,2),
(37,37,1900,100,1800,174,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',3,'PARTIAL','ORD-2611-000037','POS',1,0,3),
(38,54,13300,0,13300,175,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',3,'UNPAID','ORD-2611-000038','POS',0,0,1),
(39,20,4200,0,4200,NULL,'2026-11-29 09:00:00','2026-11-29 10:00:00','2026-11-29 09:00:00','2026-11-29 11:00:00',2,'PARTIAL','ORD-2611-000039','POS',0,0,3),
(40,18,7600,0,7600,NULL,NULL,NULL,'2026-11-29 09:00:00',NULL,0,'UNPAID','ORD-2611-000040','POS',0,0,2),
(41,58,8400,100,8300,192,'2026-11-30 09:00:00','2026-11-30 10:00:00','2026-11-30 09:00:00','2026-11-30 11:00:00',3,'PARTIAL','ORD-2611-000041','POS',1,0,1),
(42,16,7800,0,7800,193,'2026-11-30 09:00:00','2026-11-30 10:00:00','2026-11-30 09:00:00','2026-11-30 11:00:00',3,'UNPAID','ORD-2611-000042','POS',0,0,1),
(43,1,3200,0,3200,NULL,NULL,NULL,'2026-11-30 09:00:00',NULL,0,'PARTIAL','ORD-2611-000043','POS',0,0,2),
(44,17,4000,0,4000,NULL,NULL,NULL,'2026-11-30 09:00:00','2026-11-30 14:00:00',4,'UNPAID','ORD-2611-000044','POS',0,0,1),
(45,45,4400,100,4300,209,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',3,'PARTIAL','ORD-2612-000045','POS',1,0,3),
(46,64,4700,0,4700,210,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',3,'UNPAID','ORD-2612-000046','POS',0,0,1),
(47,38,4600,0,4600,NULL,'2026-12-01 09:00:00',NULL,'2026-12-01 09:00:00','2026-12-01 11:00:00',1,'PARTIAL','ORD-2612-000047','POS',0,0,3),
(48,61,6500,0,6500,NULL,'2026-12-01 09:00:00','2026-12-01 10:00:00','2026-12-01 09:00:00','2026-12-01 11:00:00',2,'UNPAID','ORD-2612-000048','POS',0,0,3),
(49,60,4800,100,4700,227,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',3,'PARTIAL','ORD-2612-000049','POS',1,0,3),
(50,65,8600,0,8600,228,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',3,'UNPAID','ORD-2612-000050','POS',0,0,2),
(51,24,850,0,850,NULL,'2026-12-02 09:00:00','2026-12-02 10:00:00','2026-12-02 09:00:00','2026-12-02 11:00:00',2,'PARTIAL','ORD-2612-000051','POS',0,0,1),
(52,16,3650,0,3650,NULL,NULL,NULL,'2026-12-02 09:00:00',NULL,0,'UNPAID','ORD-2612-000052','POS',0,0,2),
(53,45,4400,100,4300,NULL,'2026-12-03 09:00:00',NULL,'2026-12-03 09:00:00','2026-12-03 11:00:00',1,'PARTIAL','ORD-2612-000053','POS',1,0,1),
(54,4,4900,0,4900,NULL,'2026-12-03 09:00:00','2026-12-03 10:00:00','2026-12-03 09:00:00','2026-12-03 11:00:00',2,'UNPAID','ORD-2612-000054','POS',0,0,1),
(55,83,6400,0,6400,NULL,NULL,NULL,'2026-12-03 09:00:00',NULL,0,'PARTIAL','ORD-2612-000055','POS',0,0,1),
(56,39,4250,0,4250,NULL,'2026-12-03 09:00:00',NULL,'2026-12-03 09:00:00','2026-12-03 11:00:00',1,'UNPAID','ORD-2612-000056','POS',0,0,1);
INSERT INTO `ord_items` (`id`,`header_id`,`item_id`,`unit_cost`,`quantity`,`line_total`,`created_at`,`unit_selling`,`warranty_id`,`warranty_name`,`warranty_end_date`,`unit_weight`) VALUES
(1,1,24,1300,2,4600,'2026-11-20 10:00:00',2300,NULL,NULL,NULL,0.3),
(2,2,7,450,2,1700,'2026-11-20 10:00:00',850,NULL,NULL,NULL,0.3),
(3,2,8,1400,1,2200,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,0.3),
(4,3,23,650,2,2400,'2026-11-20 10:00:00',1200,NULL,NULL,NULL,0.3),
(5,5,8,1400,2,4400,'2026-11-21 10:00:00',2200,NULL,NULL,NULL,0.3),
(6,6,12,900,1,1500,'2026-11-21 10:00:00',1500,NULL,NULL,NULL,0.3),
(7,6,19,1650,2,8400,'2026-11-21 10:00:00',4200,NULL,NULL,NULL,0.3),
(8,7,16,400.0,1,1250,'2026-11-21 10:00:00',1250,NULL,NULL,NULL,0.3),
(9,8,16,400.0,1,1250,'2026-11-21 10:00:00',1250,NULL,NULL,NULL,0.3),
(10,8,10,6700,1,8900,'2026-11-21 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-21',0.3),
(11,9,24,1300,1,2300,'2026-11-22 10:00:00',2300,NULL,NULL,NULL,0.3),
(12,10,16,400.0,1,1250,'2026-11-22 10:00:00',1250,NULL,NULL,NULL,0.3),
(13,10,19,1650,1,4200,'2026-11-22 10:00:00',4200,NULL,NULL,NULL,0.3),
(14,11,12,900,2,3000,'2026-11-22 10:00:00',1500,NULL,NULL,NULL,0.3),
(15,12,17,785,1,2400,'2026-11-22 10:00:00',2400,NULL,NULL,NULL,0.3),
(16,12,7,450,1,850,'2026-11-22 10:00:00',850,NULL,NULL,NULL,0.3),
(17,13,12,900,2,3000,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,0.3),
(18,14,12,900,1,1500,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,0.3),
(19,14,22,630.0,2,3800,'2026-11-23 10:00:00',1900,NULL,NULL,NULL,0.3),
(20,15,18,960,1,2800,'2026-11-23 10:00:00',2800,NULL,NULL,NULL,0.3),
(21,16,23,650,1,1200,'2026-11-23 10:00:00',1200,NULL,NULL,NULL,0.3),
(22,16,8,1400,2,4400,'2026-11-23 10:00:00',2200,NULL,NULL,NULL,0.3),
(23,17,17,785,1,2400,'2026-11-24 10:00:00',2400,NULL,NULL,NULL,0.3),
(24,18,23,650,1,1200,'2026-11-24 10:00:00',1200,NULL,NULL,NULL,0.3),
(25,18,17,785,2,4800,'2026-11-24 10:00:00',2400,NULL,NULL,NULL,0.3),
(26,19,9,2100,1,3200,'2026-11-24 10:00:00',3200,NULL,NULL,NULL,0.3),
(27,20,24,1300,2,4600,'2026-11-24 10:00:00',2300,NULL,NULL,NULL,0.3),
(28,20,16,400.0,2,2500,'2026-11-24 10:00:00',1250,NULL,NULL,NULL,0.3),
(29,21,23,650,1,1200,'2026-11-25 10:00:00',1200,NULL,NULL,NULL,0.3),
(30,22,9,2100,2,6400,'2026-11-25 10:00:00',3200,NULL,NULL,NULL,0.3),
(31,22,17,785,2,4800,'2026-11-25 10:00:00',2400,NULL,NULL,NULL,0.3),
(32,23,19,1650,2,8400,'2026-11-25 10:00:00',4200,NULL,NULL,NULL,0.3),
(33,25,16,400.0,1,1250,'2026-11-26 10:00:00',1250,NULL,NULL,NULL,0.3),
(34,26,22,630.0,2,3800,'2026-11-26 10:00:00',1900,NULL,NULL,NULL,0.3),
(35,26,8,1400,2,4400,'2026-11-26 10:00:00',2200,NULL,NULL,NULL,0.3),
(36,27,19,1650,1,4200,'2026-11-26 10:00:00',4200,NULL,NULL,NULL,0.3),
(37,28,17,785,1,2400,'2026-11-26 10:00:00',2400,NULL,NULL,NULL,0.3),
(38,28,7,450,1,850,'2026-11-26 10:00:00',850,NULL,NULL,NULL,0.3),
(39,29,8,1400,2,4400,'2026-11-27 10:00:00',2200,NULL,NULL,NULL,0.3),
(40,30,7,450,1,850,'2026-11-27 10:00:00',850,NULL,NULL,NULL,0.3),
(41,30,16,400.0,1,1250,'2026-11-27 10:00:00',1250,NULL,NULL,NULL,0.3),
(42,31,24,1300,1,2300,'2026-11-27 10:00:00',2300,NULL,NULL,NULL,0.3),
(43,32,8,1400,2,4400,'2026-11-27 10:00:00',2200,NULL,NULL,NULL,0.3),
(44,32,16,400.0,2,2500,'2026-11-27 10:00:00',1250,NULL,NULL,NULL,0.3),
(45,33,7,450,2,1700,'2026-11-28 10:00:00',850,NULL,NULL,NULL,0.3),
(46,34,9,2100,1,3200,'2026-11-28 10:00:00',3200,NULL,NULL,NULL,0.3),
(47,34,7,450,2,1700,'2026-11-28 10:00:00',850,NULL,NULL,NULL,0.3),
(48,35,8,1400,2,4400,'2026-11-28 10:00:00',2200,NULL,NULL,NULL,0.3),
(49,36,9,2100,2,6400,'2026-11-28 10:00:00',3200,NULL,NULL,NULL,0.3),
(50,36,23,650,2,2400,'2026-11-28 10:00:00',1200,NULL,NULL,NULL,0.3),
(51,37,22,630.0,1,1900,'2026-11-29 10:00:00',1900,NULL,NULL,NULL,0.3),
(52,38,8,1400,2,4400,'2026-11-29 10:00:00',2200,NULL,NULL,NULL,0.3),
(53,38,10,6700,1,8900,'2026-11-29 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-29',0.3),
(54,39,19,1650,1,4200,'2026-11-29 10:00:00',4200,NULL,NULL,NULL,0.3),
(55,40,17,785,2,4800,'2026-11-29 10:00:00',2400,NULL,NULL,NULL,0.3),
(56,40,18,960,1,2800,'2026-11-29 10:00:00',2800,NULL,NULL,NULL,0.3),
(57,41,19,1650,2,8400,'2026-11-30 10:00:00',4200,NULL,NULL,NULL,0.3),
(58,42,9,2100,1,3200,'2026-11-30 10:00:00',3200,NULL,NULL,NULL,0.3),
(59,42,24,1300,2,4600,'2026-11-30 10:00:00',2300,NULL,NULL,NULL,0.3),
(60,43,9,2100,1,3200,'2026-11-30 10:00:00',3200,NULL,NULL,NULL,0.3),
(61,45,8,1400,2,4400,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,0.3),
(62,46,22,630.0,1,1900,'2026-12-01 10:00:00',1900,NULL,NULL,NULL,0.3),
(63,46,18,960,1,2800,'2026-12-01 10:00:00',2800,NULL,NULL,NULL,0.3),
(64,47,24,1300,2,4600,'2026-12-01 10:00:00',2300,NULL,NULL,NULL,0.3),
(65,48,24,1300,1,2300,'2026-12-01 10:00:00',2300,NULL,NULL,NULL,0.3),
(66,48,19,1650,1,4200,'2026-12-01 10:00:00',4200,NULL,NULL,NULL,0.3),
(67,49,17,785,2,4800,'2026-12-02 10:00:00',2400,NULL,NULL,NULL,0.3),
(68,50,8,1400,2,4400,'2026-12-02 10:00:00',2200,NULL,NULL,NULL,0.3),
(69,50,19,1650,1,4200,'2026-12-02 10:00:00',4200,NULL,NULL,NULL,0.3),
(70,51,7,450,1,850,'2026-12-02 10:00:00',850,NULL,NULL,NULL,0.3),
(71,52,17,785,1,2400,'2026-12-02 10:00:00',2400,NULL,NULL,NULL,0.3),
(72,52,16,400.0,1,1250,'2026-12-02 10:00:00',1250,NULL,NULL,NULL,0.3),
(73,53,8,1400,2,4400,'2026-12-03 10:00:00',2200,NULL,NULL,NULL,0.3),
(74,54,16,400.0,2,2500,'2026-12-03 10:00:00',1250,NULL,NULL,NULL,0.3),
(75,54,23,650,2,2400,'2026-12-03 10:00:00',1200,NULL,NULL,NULL,0.3),
(76,55,9,2100,2,6400,'2026-12-03 10:00:00',3200,NULL,NULL,NULL,0.3),
(77,56,12,900,2,3000,'2026-12-03 10:00:00',1500,NULL,NULL,NULL,0.3),
(78,56,16,400.0,1,1250,'2026-12-03 10:00:00',1250,NULL,NULL,NULL,0.3);
INSERT INTO `inv_header` (`id`,`inv_no`,`doc_type`,`customer_id`,`date`,`reference`,`reference_id`,`gross_total`,`discount`,`delivery_charges`,`net_total`,`settlement`,`credit_amount`,`due_date`,`quote_expiry_date`,`user_id`,`created_at`,`payment_state`,`state`) VALUES
(1,'INV-2611-000001','INVOICE',6,'2026-11-20 11:00:00','DIRECT',NULL,12100,100,0,12000,'IMMEDIATE',0,NULL,NULL,1,'2026-11-20 11:00:00','PAID','ACTIVE'),
(3,'INV-2611-000003','INVOICE',6,'2026-11-20 11:00:00','DIRECT',NULL,3000,0,0,3000,'CREDIT',1500,'2026-12-04',NULL,2,'2026-11-20 11:00:00','PARTIAL','ACTIVE'),
(4,'INV-2611-000004','INVOICE',6,'2026-11-20 11:00:00','DIRECT',NULL,5000,0,0,5000,'CREDIT',5000,'2026-12-04',NULL,3,'2026-11-20 11:00:00','UNPAID','ACTIVE'),
(5,'INV-2611-000005','INVOICE',4,'2026-11-20 11:00:00','DIRECT',NULL,8900,100,0,8800,'CREDIT',4400.0,'2026-12-04',NULL,1,'2026-11-20 11:00:00','PAID','ACTIVE'),
(6,'INV-2611-000006','INVOICE',5,'2026-11-20 11:00:00','DIRECT',NULL,4600,0,0,4600,'IMMEDIATE',0,NULL,NULL,2,'2026-11-20 11:00:00','PAID','ACTIVE'),
(7,'INV-2611-000007','INVOICE',6,'2026-11-20 11:00:00','DIRECT',NULL,3300,0,0,3300,'IMMEDIATE',0,NULL,NULL,2,'2026-11-20 11:00:00','PAID','ACTIVE'),
(8,'INV-2611-000008','INVOICE',4,'2026-11-20 11:00:00','DIRECT',NULL,2400,0,0,2400,'CREDIT',1200,'2026-12-04',NULL,1,'2026-11-20 11:00:00','PARTIAL','ACTIVE'),
(9,'INV-2611-000009','INVOICE',1,'2026-11-20 11:00:00','DIRECT',NULL,2200,100,0,2100,'CREDIT',2100,'2026-12-04',NULL,1,'2026-11-20 11:00:00','UNPAID','ACTIVE'),
(10,'INV-2611-000010','INVOICE',2,'2026-11-20 11:00:00','DIRECT',NULL,3750,0,0,3750,'CREDIT',1875.0,'2026-12-04',NULL,2,'2026-11-20 11:00:00','PAID','ACTIVE'),
(11,'QUT-2611-000011','QUOTATION',4,'2026-11-20 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,'2026-12-20',1,'2026-11-20 11:00:00','UNPAID','ACTIVE'),
(12,'INV-2611-000012','INVOICE',4,'2026-11-20 11:00:00','QUT',11,5000,0,0,5000,'IMMEDIATE',0,NULL,NULL,1,'2026-11-20 11:00:00','PAID','ACTIVE'),
(13,'QUT-2611-000013','QUOTATION',4,'2026-11-20 11:00:00','DIRECT',NULL,10000,0,0,10000,'IMMEDIATE',0,NULL,'2026-12-20',3,'2026-11-20 11:00:00','UNPAID','ACTIVE'),
(14,'QUT-2611-000014','QUOTATION',2,'2026-11-20 11:00:00','DIRECT',NULL,4400,0,0,4400,'IMMEDIATE',0,NULL,'2026-12-20',2,'2026-11-20 11:00:00','UNPAID','ACTIVE'),
(15,'INV-2611-000015','INVOICE',6,'2026-11-20 11:00:00','JOB',1,2800,100,0,2700,'CREDIT',1013,'2026-12-04',NULL,1,'2026-11-20 11:00:00','PARTIAL','ACTIVE'),
(16,'INV-2611-000016','INVOICE',1,'2026-11-20 11:00:00','JOB',2,15300,0,0,15300,'IMMEDIATE',0,NULL,NULL,1,'2026-11-20 11:00:00','PAID','ACTIVE'),
(17,'INV-2611-000017','INVOICE',6,'2026-11-20 11:00:00','ORD',1,4600,100,350,4850,'CREDIT',1863,'2026-12-04',NULL,2,'2026-11-20 11:00:00','PARTIAL','ACTIVE'),
(18,'INV-2611-000018','INVOICE',3,'2026-11-20 11:00:00','ORD',2,3900,0,0,3900,'IMMEDIATE',0,NULL,NULL,1,'2026-11-20 11:00:00','PAID','ACTIVE'),
(19,'INV-2611-000019','INVOICE',9,'2026-11-21 11:00:00','DIRECT',NULL,7300,100,0,7200,'IMMEDIATE',0,NULL,NULL,1,'2026-11-21 11:00:00','PAID','ACTIVE'),
(20,'INV-2611-000020','INVOICE',3,'2026-11-21 11:00:00','DIRECT',NULL,2500,0,0,2500,'IMMEDIATE',0,NULL,NULL,1,'2026-11-21 11:00:00','PAID','ACTIVE'),
(21,'INV-2611-000021','INVOICE',2,'2026-11-21 11:00:00','DIRECT',NULL,6400,0,0,6400,'CREDIT',3200,'2026-12-05',NULL,1,'2026-11-21 11:00:00','PARTIAL','ACTIVE'),
(22,'INV-2611-000022','INVOICE',7,'2026-11-21 11:00:00','DIRECT',NULL,17100,0,0,17100,'CREDIT',17100,'2026-12-05',NULL,2,'2026-11-21 11:00:00','UNPAID','ACTIVE'),
(23,'INV-2611-000023','INVOICE',9,'2026-11-21 11:00:00','DIRECT',NULL,1700,100,0,1600,'CREDIT',800.0,'2026-12-05',NULL,2,'2026-11-21 11:00:00','PAID','ACTIVE'),
(24,'INV-2611-000024','INVOICE',5,'2026-11-21 11:00:00','DIRECT',NULL,2400,0,0,2400,'IMMEDIATE',0,NULL,NULL,2,'2026-11-21 11:00:00','PAID','ACTIVE'),
(25,'INV-2611-000025','INVOICE',2,'2026-11-21 11:00:00','DIRECT',NULL,10000,0,0,10000,'IMMEDIATE',0,NULL,NULL,3,'2026-11-21 11:00:00','PAID','ACTIVE'),
(26,'INV-2611-000026','INVOICE',7,'2026-11-21 11:00:00','DIRECT',NULL,2500,0,0,2500,'CREDIT',1250,'2026-12-05',NULL,2,'2026-11-21 11:00:00','PARTIAL','ACTIVE'),
(27,'INV-2611-000027','INVOICE',7,'2026-11-21 11:00:00','DIRECT',NULL,1250,100,0,1150,'CREDIT',1150,'2026-12-05',NULL,3,'2026-11-21 11:00:00','UNPAID','ACTIVE'),
(28,'INV-2611-000028','INVOICE',11,'2026-11-21 11:00:00','DIRECT',NULL,6100,0,0,6100,'CREDIT',3050.0,'2026-12-05',NULL,2,'2026-11-21 11:00:00','PAID','ACTIVE'),
(29,'QUT-2611-000029','QUOTATION',2,'2026-11-21 11:00:00','DIRECT',NULL,3800,0,0,3800,'IMMEDIATE',0,NULL,'2026-12-21',3,'2026-11-21 11:00:00','UNPAID','ACTIVE'),
(30,'QUT-2611-000030','QUOTATION',5,'2026-11-21 11:00:00','DIRECT',NULL,14800,0,0,14800,'IMMEDIATE',0,NULL,'2026-12-21',2,'2026-11-21 11:00:00','UNPAID','ACTIVE'),
(31,'QUT-2611-000031','QUOTATION',7,'2026-11-21 11:00:00','DIRECT',NULL,1500,0,0,1500,'IMMEDIATE',0,NULL,'2026-12-21',1,'2026-11-21 11:00:00','UNPAID','ACTIVE'),
(32,'INV-2611-000032','INVOICE',12,'2026-11-21 11:00:00','JOB',5,850,100,0,750,'IMMEDIATE',0,NULL,NULL,3,'2026-11-21 11:00:00','PAID','ACTIVE'),
(33,'INV-2611-000033','INVOICE',8,'2026-11-21 11:00:00','JOB',6,2750,0,0,2750,'IMMEDIATE',0,NULL,NULL,1,'2026-11-21 11:00:00','PAID','ACTIVE'),
(34,'INV-2611-000034','INVOICE',4,'2026-11-21 11:00:00','ORD',5,4400,100,350,4650,'IMMEDIATE',0,NULL,NULL,2,'2026-11-21 11:00:00','PAID','ACTIVE'),
(35,'INV-2611-000035','INVOICE',5,'2026-11-21 11:00:00','ORD',6,9900,0,0,9900,'IMMEDIATE',0,NULL,NULL,2,'2026-11-21 11:00:00','PAID','ACTIVE'),
(36,'INV-2611-000036','INVOICE',14,'2026-11-22 11:00:00','DIRECT',NULL,2750,100,0,2650,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(37,'INV-2611-000037','INVOICE',2,'2026-11-22 11:00:00','DIRECT',NULL,3000,0,0,3000,'IMMEDIATE',0,NULL,NULL,3,'2026-11-22 11:00:00','PAID','ACTIVE'),
(38,'INV-2611-000038','INVOICE',4,'2026-11-22 11:00:00','DIRECT',NULL,4600,0,0,4600,'CREDIT',2300,'2026-12-06',NULL,2,'2026-11-22 11:00:00','PARTIAL','ACTIVE'),
(39,'INV-2611-000039','INVOICE',5,'2026-11-22 11:00:00','DIRECT',NULL,3200,0,0,3200,'CREDIT',3200,'2026-12-06',NULL,2,'2026-11-22 11:00:00','UNPAID','ACTIVE'),
(40,'INV-2611-000040','INVOICE',3,'2026-11-22 11:00:00','DIRECT',NULL,1500,100,0,1400,'CREDIT',700.0,'2026-12-06',NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(41,'INV-2611-000041','INVOICE',3,'2026-11-22 11:00:00','DIRECT',NULL,1250,0,0,1250,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(42,'INV-2611-000042','INVOICE',2,'2026-11-22 11:00:00','DIRECT',NULL,6450,0,0,6450,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(43,'INV-2611-000043','INVOICE',4,'2026-11-22 11:00:00','DIRECT',NULL,5000,0,0,5000,'CREDIT',2500,'2026-12-06',NULL,3,'2026-11-22 11:00:00','PARTIAL','ACTIVE'),
(44,'INV-2611-000044','INVOICE',15,'2026-11-22 11:00:00','DIRECT',NULL,5600,100,0,5500,'CREDIT',5500,'2026-12-06',NULL,3,'2026-11-22 11:00:00','UNPAID','ACTIVE'),
(45,'INV-2611-000045','INVOICE',9,'2026-11-22 11:00:00','DIRECT',NULL,6800,0,0,6800,'CREDIT',3400.0,'2026-12-06',NULL,2,'2026-11-22 11:00:00','PAID','ACTIVE'),
(46,'QUT-2611-000046','QUOTATION',4,'2026-11-22 11:00:00','DIRECT',NULL,6400,0,0,6400,'IMMEDIATE',0,NULL,'2026-12-22',1,'2026-11-22 11:00:00','UNPAID','ACTIVE'),
(47,'INV-2611-000047','INVOICE',4,'2026-11-22 11:00:00','QUT',46,6400,0,0,6400,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(48,'QUT-2611-000048','QUOTATION',10,'2026-11-22 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,'2026-12-22',2,'2026-11-22 11:00:00','UNPAID','ACTIVE'),
(49,'QUT-2611-000049','QUOTATION',4,'2026-11-22 11:00:00','DIRECT',NULL,2500,0,0,2500,'IMMEDIATE',0,NULL,'2026-12-22',1,'2026-11-22 11:00:00','UNPAID','ACTIVE'),
(50,'INV-2611-000050','INVOICE',2,'2026-11-22 11:00:00','JOB',9,3200,100,0,3100,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(51,'INV-2611-000051','INVOICE',6,'2026-11-22 11:00:00','JOB',10,5700,0,0,5700,'CREDIT',2850,'2026-12-06',NULL,1,'2026-11-22 11:00:00','PARTIAL','ACTIVE'),
(52,'INV-2611-000052','INVOICE',9,'2026-11-22 11:00:00','ORD',9,2300,100,350,2550,'IMMEDIATE',0,NULL,NULL,1,'2026-11-22 11:00:00','PAID','ACTIVE'),
(53,'INV-2611-000053','INVOICE',14,'2026-11-22 11:00:00','ORD',10,5450,0,0,5450,'CREDIT',2725,'2026-12-06',NULL,1,'2026-11-22 11:00:00','PARTIAL','ACTIVE'),
(54,'INV-2611-000054','INVOICE',23,'2026-11-23 11:00:00','DIRECT',NULL,5300,100,0,5200,'IMMEDIATE',0,NULL,NULL,1,'2026-11-23 11:00:00','PAID','ACTIVE'),
(55,'INV-2611-000055','INVOICE',15,'2026-11-23 11:00:00','DIRECT',NULL,1700,0,0,1700,'IMMEDIATE',0,NULL,NULL,3,'2026-11-23 11:00:00','PAID','ACTIVE'),
(56,'INV-2611-000056','INVOICE',1,'2026-11-23 11:00:00','DIRECT',NULL,2500,0,0,2500,'CREDIT',1250,'2026-12-07',NULL,2,'2026-11-23 11:00:00','PARTIAL','ACTIVE'),
(57,'INV-2611-000057','INVOICE',15,'2026-11-23 11:00:00','DIRECT',NULL,5400,0,0,5400,'CREDIT',5400,'2026-12-07',NULL,2,'2026-11-23 11:00:00','UNPAID','ACTIVE'),
(58,'INV-2611-000058','INVOICE',3,'2026-11-23 11:00:00','DIRECT',NULL,3000,100,0,2900,'CREDIT',1450.0,'2026-12-07',NULL,3,'2026-11-23 11:00:00','PAID','ACTIVE'),
(59,'INV-2611-000059','INVOICE',1,'2026-11-23 11:00:00','DIRECT',NULL,1250,0,0,1250,'IMMEDIATE',0,NULL,NULL,2,'2026-11-23 11:00:00','PAID','ACTIVE'),
(60,'INV-2611-000060','INVOICE',8,'2026-11-23 11:00:00','DIRECT',NULL,16100,0,0,16100,'IMMEDIATE',0,NULL,NULL,3,'2026-11-23 11:00:00','PAID','ACTIVE'),
(61,'INV-2611-000061','INVOICE',6,'2026-11-23 11:00:00','DIRECT',NULL,2800,0,0,2800,'CREDIT',1400,'2026-12-07',NULL,1,'2026-11-23 11:00:00','PARTIAL','ACTIVE'),
(62,'INV-2611-000062','INVOICE',7,'2026-11-23 11:00:00','DIRECT',NULL,1250,100,0,1150,'CREDIT',1150,'2026-12-07',NULL,1,'2026-11-23 11:00:00','UNPAID','ACTIVE'),
(63,'INV-2611-000063','INVOICE',1,'2026-11-23 11:00:00','DIRECT',NULL,7400,0,0,7400,'CREDIT',3700.0,'2026-12-07',NULL,1,'2026-11-23 11:00:00','PAID','ACTIVE'),
(64,'QUT-2611-000064','QUOTATION',19,'2026-11-23 11:00:00','DIRECT',NULL,850,0,0,850,'IMMEDIATE',0,NULL,'2026-12-23',1,'2026-11-23 11:00:00','UNPAID','ACTIVE'),
(65,'QUT-2611-000065','QUOTATION',12,'2026-11-23 11:00:00','DIRECT',NULL,6600,0,0,6600,'IMMEDIATE',0,NULL,'2026-12-23',2,'2026-11-23 11:00:00','UNPAID','ACTIVE'),
(66,'QUT-2611-000066','QUOTATION',4,'2026-11-23 11:00:00','DIRECT',NULL,3200,0,0,3200,'IMMEDIATE',0,NULL,'2026-12-23',2,'2026-11-23 11:00:00','UNPAID','ACTIVE'),
(67,'INV-2611-000067','INVOICE',14,'2026-11-23 11:00:00','JOB',13,1250,100,0,1150,'CREDIT',432,'2026-12-07',NULL,2,'2026-11-23 11:00:00','PARTIAL','ACTIVE'),
(68,'INV-2611-000068','INVOICE',5,'2026-11-23 11:00:00','JOB',14,8600,0,0,8600,'IMMEDIATE',0,NULL,NULL,1,'2026-11-23 11:00:00','PAID','ACTIVE'),
(69,'INV-2611-000069','INVOICE',24,'2026-11-23 11:00:00','ORD',13,3000,100,350,3250,'CREDIT',1263,'2026-12-07',NULL,2,'2026-11-23 11:00:00','PARTIAL','ACTIVE'),
(70,'INV-2611-000070','INVOICE',6,'2026-11-23 11:00:00','ORD',14,5300,0,0,5300,'IMMEDIATE',0,NULL,NULL,3,'2026-11-23 11:00:00','PAID','ACTIVE'),
(71,'INV-2611-000071','INVOICE',19,'2026-11-24 11:00:00','DIRECT',NULL,14450,100,0,14350,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(73,'INV-2611-000073','INVOICE',12,'2026-11-24 11:00:00','DIRECT',NULL,400,0,0,400,'CREDIT',200,'2026-12-08',NULL,2,'2026-11-24 11:00:00','PARTIAL','ACTIVE'),
(74,'INV-2611-000074','INVOICE',16,'2026-11-24 11:00:00','DIRECT',NULL,14700,0,0,14700,'CREDIT',14700,'2026-12-08',NULL,3,'2026-11-24 11:00:00','UNPAID','ACTIVE'),
(75,'INV-2611-000075','INVOICE',27,'2026-11-24 11:00:00','DIRECT',NULL,4400,100,0,4300,'CREDIT',2150.0,'2026-12-08',NULL,2,'2026-11-24 11:00:00','PAID','ACTIVE'),
(76,'INV-2611-000076','INVOICE',2,'2026-11-24 11:00:00','DIRECT',NULL,2300,0,0,2300,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(77,'INV-2611-000077','INVOICE',15,'2026-11-24 11:00:00','DIRECT',NULL,8100,0,0,8100,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(78,'INV-2611-000078','INVOICE',23,'2026-11-24 11:00:00','DIRECT',NULL,4600,0,0,4600,'CREDIT',2300,'2026-12-08',NULL,2,'2026-11-24 11:00:00','PARTIAL','ACTIVE'),
(79,'INV-2611-000079','INVOICE',17,'2026-11-24 11:00:00','DIRECT',NULL,4400,100,0,4300,'CREDIT',4300,'2026-12-08',NULL,3,'2026-11-24 11:00:00','UNPAID','ACTIVE'),
(80,'INV-2611-000080','INVOICE',13,'2026-11-24 11:00:00','DIRECT',NULL,6300,0,0,6300,'CREDIT',3150.0,'2026-12-08',NULL,3,'2026-11-24 11:00:00','PAID','ACTIVE'),
(81,'QUT-2611-000081','QUOTATION',17,'2026-11-24 11:00:00','DIRECT',NULL,3200,0,0,3200,'IMMEDIATE',0,NULL,'2026-12-24',3,'2026-11-24 11:00:00','UNPAID','ACTIVE'),
(82,'INV-2611-000082','INVOICE',17,'2026-11-24 11:00:00','QUT',81,3200,0,0,3200,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(83,'QUT-2611-000083','QUOTATION',9,'2026-11-24 11:00:00','DIRECT',NULL,4700,0,0,4700,'IMMEDIATE',0,NULL,'2026-12-24',3,'2026-11-24 11:00:00','UNPAID','ACTIVE'),
(84,'QUT-2611-000084','QUOTATION',25,'2026-11-24 11:00:00','DIRECT',NULL,2500,0,0,2500,'IMMEDIATE',0,NULL,'2026-12-24',3,'2026-11-24 11:00:00','UNPAID','ACTIVE'),
(85,'INV-2611-000085','INVOICE',22,'2026-11-24 11:00:00','JOB',17,3800,100,0,3700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(86,'INV-2611-000086','INVOICE',21,'2026-11-24 11:00:00','JOB',18,5000,0,0,5000,'IMMEDIATE',0,NULL,NULL,2,'2026-11-24 11:00:00','PAID','ACTIVE'),
(87,'INV-2611-000087','INVOICE',26,'2026-11-24 11:00:00','ORD',17,2400,100,350,2650,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(88,'INV-2611-000088','INVOICE',30,'2026-11-24 11:00:00','ORD',18,6000,0,0,6000,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','ACTIVE'),
(89,'INV-2611-000089','INVOICE',15,'2026-11-25 11:00:00','DIRECT',NULL,6800,100,0,6700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-25 11:00:00','PAID','ACTIVE'),
(90,'INV-2611-000090','INVOICE',11,'2026-11-25 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,NULL,2,'2026-11-25 11:00:00','PAID','ACTIVE'),
(91,'INV-2611-000091','INVOICE',19,'2026-11-25 11:00:00','DIRECT',NULL,2200,0,0,2200,'CREDIT',1100,'2026-12-09',NULL,2,'2026-11-25 11:00:00','PARTIAL','ACTIVE'),
(92,'INV-2611-000092','INVOICE',17,'2026-11-25 11:00:00','DIRECT',NULL,8600,0,0,8600,'CREDIT',8600,'2026-12-09',NULL,1,'2026-11-25 11:00:00','UNPAID','ACTIVE'),
(93,'INV-2611-000093','INVOICE',5,'2026-11-25 11:00:00','DIRECT',NULL,1250,100,0,1150,'CREDIT',575.0,'2026-12-09',NULL,1,'2026-11-25 11:00:00','PAID','ACTIVE'),
(94,'INV-2611-000094','INVOICE',7,'2026-11-25 11:00:00','DIRECT',NULL,8900,0,0,8900,'IMMEDIATE',0,NULL,NULL,1,'2026-11-25 11:00:00','PAID','ACTIVE'),
(95,'INV-2611-000095','INVOICE',4,'2026-11-25 11:00:00','DIRECT',NULL,6800,0,0,6800,'IMMEDIATE',0,NULL,NULL,3,'2026-11-25 11:00:00','PAID','ACTIVE'),
(96,'INV-2611-000096','INVOICE',3,'2026-11-25 11:00:00','DIRECT',NULL,8900,0,0,8900,'CREDIT',4450,'2026-12-09',NULL,3,'2026-11-25 11:00:00','PARTIAL','ACTIVE'),
(97,'INV-2611-000097','INVOICE',27,'2026-11-25 11:00:00','DIRECT',NULL,2400,100,0,2300,'CREDIT',2300,'2026-12-09',NULL,2,'2026-11-25 11:00:00','UNPAID','ACTIVE'),
(98,'INV-2611-000098','INVOICE',6,'2026-11-25 11:00:00','DIRECT',NULL,6100,0,0,6100,'CREDIT',3050.0,'2026-12-09',NULL,2,'2026-11-25 11:00:00','PAID','ACTIVE'),
(99,'QUT-2611-000099','QUOTATION',16,'2026-11-25 11:00:00','DIRECT',NULL,3200,0,0,3200,'IMMEDIATE',0,NULL,'2026-12-25',1,'2026-11-25 11:00:00','UNPAID','ACTIVE'),
(100,'QUT-2611-000100','QUOTATION',16,'2026-11-25 11:00:00','DIRECT',NULL,6400,0,0,6400,'IMMEDIATE',0,NULL,'2026-12-25',2,'2026-11-25 11:00:00','UNPAID','ACTIVE'),
(101,'QUT-2611-000101','QUOTATION',24,'2026-11-25 11:00:00','DIRECT',NULL,2200,0,0,2200,'IMMEDIATE',0,NULL,'2026-12-25',2,'2026-11-25 11:00:00','UNPAID','ACTIVE'),
(102,'INV-2611-000102','INVOICE',14,'2026-11-25 11:00:00','JOB',21,2400,100,0,2300,'IMMEDIATE',0,NULL,NULL,1,'2026-11-25 11:00:00','PAID','ACTIVE'),
(103,'INV-2611-000103','INVOICE',27,'2026-11-25 11:00:00','JOB',22,10200,0,0,10200,'CREDIT',5100,'2026-12-09',NULL,1,'2026-11-25 11:00:00','PARTIAL','ACTIVE'),
(104,'INV-2611-000104','INVOICE',10,'2026-11-25 11:00:00','ORD',21,1200,100,350,1450,'IMMEDIATE',0,NULL,NULL,1,'2026-11-25 11:00:00','PAID','ACTIVE'),
(105,'INV-2611-000105','INVOICE',10,'2026-11-25 11:00:00','ORD',22,11200,0,0,11200,'CREDIT',5600,'2026-12-09',NULL,1,'2026-11-25 11:00:00','PARTIAL','ACTIVE'),
(106,'INV-2611-000106','INVOICE',23,'2026-11-26 11:00:00','DIRECT',NULL,4700,100,0,4600,'IMMEDIATE',0,NULL,NULL,1,'2026-11-26 11:00:00','PAID','ACTIVE'),
(107,'INV-2611-000107','INVOICE',1,'2026-11-26 11:00:00','DIRECT',NULL,3200,0,0,3200,'IMMEDIATE',0,NULL,NULL,3,'2026-11-26 11:00:00','PAID','ACTIVE'),
(108,'INV-2611-000108','INVOICE',16,'2026-11-26 11:00:00','DIRECT',NULL,2300,0,0,2300,'CREDIT',1150,'2026-12-10',NULL,3,'2026-11-26 11:00:00','PARTIAL','ACTIVE'),
(109,'INV-2611-000109','INVOICE',8,'2026-11-26 11:00:00','DIRECT',NULL,7200,0,0,7200,'CREDIT',7200,'2026-12-10',NULL,2,'2026-11-26 11:00:00','UNPAID','ACTIVE'),
(110,'INV-2611-000110','INVOICE',22,'2026-11-26 11:00:00','DIRECT',NULL,3200,100,0,3100,'CREDIT',1550.0,'2026-12-10',NULL,1,'2026-11-26 11:00:00','PAID','ACTIVE'),
(111,'INV-2611-000111','INVOICE',14,'2026-11-26 11:00:00','DIRECT',NULL,4400,0,0,4400,'IMMEDIATE',0,NULL,NULL,3,'2026-11-26 11:00:00','PAID','ACTIVE'),
(112,'INV-2611-000112','INVOICE',5,'2026-11-26 11:00:00','DIRECT',NULL,12700,0,0,12700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-26 11:00:00','PAID','ACTIVE'),
(113,'INV-2611-000113','INVOICE',26,'2026-11-26 11:00:00','DIRECT',NULL,4600,0,0,4600,'CREDIT',2300,'2026-12-10',NULL,2,'2026-11-26 11:00:00','PARTIAL','ACTIVE'),
(114,'INV-2611-000114','INVOICE',4,'2026-11-26 11:00:00','DIRECT',NULL,1700,100,0,1600,'CREDIT',1600,'2026-12-10',NULL,1,'2026-11-26 11:00:00','UNPAID','ACTIVE'),
(115,'INV-2611-000115','INVOICE',18,'2026-11-26 11:00:00','DIRECT',NULL,2950,0,0,2950,'CREDIT',1475.0,'2026-12-10',NULL,3,'2026-11-26 11:00:00','PAID','ACTIVE'),
(116,'QUT-2611-000116','QUOTATION',13,'2026-11-26 11:00:00','DIRECT',NULL,2200,0,0,2200,'IMMEDIATE',0,NULL,'2026-12-26',1,'2026-11-26 11:00:00','UNPAID','ACTIVE'),
(117,'INV-2611-000117','INVOICE',13,'2026-11-26 11:00:00','QUT',116,2200,0,0,2200,'IMMEDIATE',0,NULL,NULL,2,'2026-11-26 11:00:00','PAID','ACTIVE'),
(118,'QUT-2611-000118','QUOTATION',5,'2026-11-26 11:00:00','DIRECT',NULL,3350,0,0,3350,'IMMEDIATE',0,NULL,'2026-12-26',3,'2026-11-26 11:00:00','UNPAID','ACTIVE'),
(119,'QUT-2611-000119','QUOTATION',17,'2026-11-26 11:00:00','DIRECT',NULL,1250,0,0,1250,'IMMEDIATE',0,NULL,'2026-12-26',3,'2026-11-26 11:00:00','UNPAID','ACTIVE'),
(120,'INV-2611-000120','INVOICE',4,'2026-11-26 11:00:00','JOB',25,3200,100,0,3100,'CREDIT',1163,'2026-12-10',NULL,2,'2026-11-26 11:00:00','PARTIAL','ACTIVE'),
(121,'INV-2611-000121','INVOICE',11,'2026-11-26 11:00:00','JOB',26,6700,0,0,6700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-26 11:00:00','PAID','ACTIVE'),
(122,'INV-2611-000122','INVOICE',39,'2026-11-26 11:00:00','ORD',25,1250,100,350,1500,'CREDIT',607,'2026-12-10',NULL,2,'2026-11-26 11:00:00','PARTIAL','ACTIVE'),
(123,'INV-2611-000123','INVOICE',36,'2026-11-26 11:00:00','ORD',26,8200,0,0,8200,'IMMEDIATE',0,NULL,NULL,2,'2026-11-26 11:00:00','PAID','ACTIVE'),
(124,'INV-2611-000124','INVOICE',32,'2026-11-27 11:00:00','DIRECT',NULL,8800,100,0,8700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-27 11:00:00','PAID','ACTIVE'),
(125,'INV-2611-000125','INVOICE',33,'2026-11-27 11:00:00','DIRECT',NULL,6400,0,0,6400,'IMMEDIATE',0,NULL,NULL,3,'2026-11-27 11:00:00','PAID','ACTIVE'),
(126,'INV-2611-000126','INVOICE',39,'2026-11-27 11:00:00','DIRECT',NULL,2500,0,0,2500,'CREDIT',1250,'2026-12-11',NULL,3,'2026-11-27 11:00:00','PARTIAL','ACTIVE'),
(127,'INV-2611-000127','INVOICE',41,'2026-11-27 11:00:00','DIRECT',NULL,3600,0,0,3600,'CREDIT',3600,'2026-12-11',NULL,2,'2026-11-27 11:00:00','UNPAID','ACTIVE'),
(128,'INV-2611-000128','INVOICE',2,'2026-11-27 11:00:00','DIRECT',NULL,800,100,0,700,'CREDIT',350.0,'2026-12-11',NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(129,'INV-2611-000129','INVOICE',42,'2026-11-27 11:00:00','DIRECT',NULL,3000,0,0,3000,'IMMEDIATE',0,NULL,NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(130,'INV-2611-000130','INVOICE',28,'2026-11-27 11:00:00','DIRECT',NULL,4800,0,0,4800,'IMMEDIATE',0,NULL,NULL,3,'2026-11-27 11:00:00','PAID','ACTIVE'),
(131,'INV-2611-000131','INVOICE',11,'2026-11-27 11:00:00','DIRECT',NULL,2400,0,0,2400,'CREDIT',1200,'2026-12-11',NULL,3,'2026-11-27 11:00:00','PARTIAL','ACTIVE'),
(132,'INV-2611-000132','INVOICE',10,'2026-11-27 11:00:00','DIRECT',NULL,8900,100,0,8800,'CREDIT',8800,'2026-12-11',NULL,3,'2026-11-27 11:00:00','UNPAID','ACTIVE'),
(133,'INV-2611-000133','INVOICE',17,'2026-11-27 11:00:00','DIRECT',NULL,3050,0,0,3050,'CREDIT',1525.0,'2026-12-11',NULL,1,'2026-11-27 11:00:00','PAID','ACTIVE'),
(134,'QUT-2611-000134','QUOTATION',18,'2026-11-27 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,'2026-12-27',1,'2026-11-27 11:00:00','UNPAID','ACTIVE'),
(135,'QUT-2611-000135','QUOTATION',41,'2026-11-27 11:00:00','DIRECT',NULL,7200,0,0,7200,'IMMEDIATE',0,NULL,'2026-12-27',2,'2026-11-27 11:00:00','UNPAID','ACTIVE'),
(136,'QUT-2611-000136','QUOTATION',47,'2026-11-27 11:00:00','DIRECT',NULL,6400,0,0,6400,'IMMEDIATE',0,NULL,'2026-12-27',1,'2026-11-27 11:00:00','UNPAID','ACTIVE'),
(137,'INV-2611-000137','INVOICE',48,'2026-11-27 11:00:00','JOB',29,6400,100,0,6300,'IMMEDIATE',0,NULL,NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(138,'INV-2611-000138','INVOICE',47,'2026-11-27 11:00:00','JOB',30,9750,0,0,9750,'IMMEDIATE',0,NULL,NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(139,'INV-2611-000139','INVOICE',1,'2026-11-27 11:00:00','ORD',29,4400,100,350,4650,'IMMEDIATE',0,NULL,NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(140,'INV-2611-000140','INVOICE',19,'2026-11-27 11:00:00','ORD',30,2100,0,0,2100,'IMMEDIATE',0,NULL,NULL,2,'2026-11-27 11:00:00','PAID','ACTIVE'),
(141,'INV-2611-000141','INVOICE',23,'2026-11-28 11:00:00','DIRECT',NULL,6300,100,0,6200,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','ACTIVE'),
(143,'INV-2611-000143','INVOICE',20,'2026-11-28 11:00:00','DIRECT',NULL,2300,0,0,2300,'CREDIT',1150,'2026-12-12',NULL,1,'2026-11-28 11:00:00','PARTIAL','ACTIVE'),
(144,'INV-2611-000144','INVOICE',54,'2026-11-28 11:00:00','DIRECT',NULL,18100,0,0,18100,'CREDIT',18100,'2026-12-12',NULL,3,'2026-11-28 11:00:00','UNPAID','ACTIVE'),
(145,'INV-2611-000145','INVOICE',42,'2026-11-28 11:00:00','DIRECT',NULL,2500,100,0,2400,'CREDIT',1200.0,'2026-12-12',NULL,1,'2026-11-28 11:00:00','PAID','ACTIVE'),
(146,'INV-2611-000146','INVOICE',51,'2026-11-28 11:00:00','DIRECT',NULL,400,0,0,400,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','ACTIVE'),
(147,'INV-2611-000147','INVOICE',20,'2026-11-28 11:00:00','DIRECT',NULL,5900,0,0,5900,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','ACTIVE'),
(148,'INV-2611-000148','INVOICE',39,'2026-11-28 11:00:00','DIRECT',NULL,1500,0,0,1500,'CREDIT',750,'2026-12-12',NULL,1,'2026-11-28 11:00:00','PARTIAL','ACTIVE'),
(149,'INV-2611-000149','INVOICE',53,'2026-11-28 11:00:00','DIRECT',NULL,400,100,0,300,'CREDIT',300,'2026-12-12',NULL,1,'2026-11-28 11:00:00','UNPAID','ACTIVE'),
(150,'INV-2611-000150','INVOICE',40,'2026-11-28 11:00:00','DIRECT',NULL,9400,0,0,9400,'CREDIT',4700.0,'2026-12-12',NULL,1,'2026-11-28 11:00:00','PAID','ACTIVE'),
(151,'QUT-2611-000151','QUOTATION',53,'2026-11-28 11:00:00','DIRECT',NULL,4800,0,0,4800,'IMMEDIATE',0,NULL,'2026-12-28',3,'2026-11-28 11:00:00','UNPAID','ACTIVE'),
(152,'INV-2611-000152','INVOICE',53,'2026-11-28 11:00:00','QUT',151,4800,0,0,4800,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','ACTIVE'),
(153,'QUT-2611-000153','QUOTATION',48,'2026-11-28 11:00:00','DIRECT',NULL,10600,0,0,10600,'IMMEDIATE',0,NULL,'2026-12-28',1,'2026-11-28 11:00:00','UNPAID','ACTIVE'),
(154,'QUT-2611-000154','QUOTATION',15,'2026-11-28 11:00:00','DIRECT',NULL,2200,0,0,2200,'IMMEDIATE',0,NULL,'2026-12-28',2,'2026-11-28 11:00:00','UNPAID','ACTIVE'),
(155,'INV-2611-000155','INVOICE',5,'2026-11-28 11:00:00','JOB',33,1500,100,0,1400,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','ACTIVE'),
(156,'INV-2611-000156','INVOICE',51,'2026-11-28 11:00:00','JOB',34,3650,0,0,3650,'CREDIT',1825,'2026-12-12',NULL,1,'2026-11-28 11:00:00','PARTIAL','ACTIVE'),
(157,'INV-2611-000157','INVOICE',36,'2026-11-28 11:00:00','ORD',33,1700,100,350,1950,'IMMEDIATE',0,NULL,NULL,3,'2026-11-28 11:00:00','PAID','ACTIVE'),
(158,'INV-2611-000158','INVOICE',30,'2026-11-28 11:00:00','ORD',34,4900,0,0,4900,'CREDIT',2450,'2026-12-12',NULL,2,'2026-11-28 11:00:00','PARTIAL','ACTIVE'),
(159,'INV-2611-000159','INVOICE',23,'2026-11-29 11:00:00','DIRECT',NULL,7900,100,0,7800,'IMMEDIATE',0,NULL,NULL,1,'2026-11-29 11:00:00','PAID','ACTIVE'),
(160,'INV-2611-000160','INVOICE',59,'2026-11-29 11:00:00','DIRECT',NULL,2200,0,0,2200,'IMMEDIATE',0,NULL,NULL,1,'2026-11-29 11:00:00','PAID','ACTIVE'),
(161,'INV-2611-000161','INVOICE',43,'2026-11-29 11:00:00','DIRECT',NULL,2400,0,0,2400,'CREDIT',1200,'2026-12-13',NULL,1,'2026-11-29 11:00:00','PARTIAL','ACTIVE'),
(162,'INV-2611-000162','INVOICE',56,'2026-11-29 11:00:00','DIRECT',NULL,10800,0,0,10800,'CREDIT',10800,'2026-12-13',NULL,2,'2026-11-29 11:00:00','UNPAID','ACTIVE'),
(163,'INV-2611-000163','INVOICE',55,'2026-11-29 11:00:00','DIRECT',NULL,6400,100,0,6300,'CREDIT',3150.0,'2026-12-13',NULL,2,'2026-11-29 11:00:00','PAID','ACTIVE'),
(164,'INV-2611-000164','INVOICE',9,'2026-11-29 11:00:00','DIRECT',NULL,1700,0,0,1700,'IMMEDIATE',0,NULL,NULL,3,'2026-11-29 11:00:00','PAID','ACTIVE'),
(165,'INV-2611-000165','INVOICE',22,'2026-11-29 11:00:00','DIRECT',NULL,10400,0,0,10400,'IMMEDIATE',0,NULL,NULL,1,'2026-11-29 11:00:00','PAID','ACTIVE'),
(166,'INV-2611-000166','INVOICE',16,'2026-11-29 11:00:00','DIRECT',NULL,4600,0,0,4600,'CREDIT',2300,'2026-12-13',NULL,1,'2026-11-29 11:00:00','PARTIAL','ACTIVE'),
(167,'INV-2611-000167','INVOICE',42,'2026-11-29 11:00:00','DIRECT',NULL,13900,100,0,13800,'CREDIT',13800,'2026-12-13',NULL,2,'2026-11-29 11:00:00','UNPAID','ACTIVE'),
(168,'INV-2611-000168','INVOICE',31,'2026-11-29 11:00:00','DIRECT',NULL,3350,0,0,3350,'CREDIT',1675.0,'2026-12-13',NULL,2,'2026-11-29 11:00:00','PAID','ACTIVE'),
(169,'QUT-2611-000169','QUOTATION',22,'2026-11-29 11:00:00','DIRECT',NULL,850,0,0,850,'IMMEDIATE',0,NULL,'2026-12-29',2,'2026-11-29 11:00:00','UNPAID','ACTIVE'),
(170,'QUT-2611-000170','QUOTATION',15,'2026-11-29 11:00:00','DIRECT',NULL,4900,0,0,4900,'IMMEDIATE',0,NULL,'2026-12-29',3,'2026-11-29 11:00:00','UNPAID','ACTIVE'),
(171,'QUT-2611-000171','QUOTATION',9,'2026-11-29 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,'2026-12-29',3,'2026-11-29 11:00:00','UNPAID','ACTIVE'),
(172,'INV-2611-000172','INVOICE',12,'2026-11-29 11:00:00','JOB',37,6400,100,0,6300,'CREDIT',2363,'2026-12-13',NULL,2,'2026-11-29 11:00:00','PARTIAL','ACTIVE'),
(173,'INV-2611-000173','INVOICE',51,'2026-11-29 11:00:00','JOB',38,5900,0,0,5900,'IMMEDIATE',0,NULL,NULL,3,'2026-11-29 11:00:00','PAID','ACTIVE'),
(174,'INV-2611-000174','INVOICE',37,'2026-11-29 11:00:00','ORD',37,1900,100,350,2150,'CREDIT',850,'2026-12-13',NULL,1,'2026-11-29 11:00:00','PARTIAL','ACTIVE'),
(175,'INV-2611-000175','INVOICE',54,'2026-11-29 11:00:00','ORD',38,13300,0,0,13300,'IMMEDIATE',0,NULL,NULL,3,'2026-11-29 11:00:00','PAID','ACTIVE'),
(176,'INV-2611-000176','INVOICE',21,'2026-11-30 11:00:00','DIRECT',NULL,8800,100,0,8700,'IMMEDIATE',0,NULL,NULL,3,'2026-11-30 11:00:00','PAID','ACTIVE'),
(177,'INV-2611-000177','INVOICE',12,'2026-11-30 11:00:00','DIRECT',NULL,3000,0,0,3000,'IMMEDIATE',0,NULL,NULL,1,'2026-11-30 11:00:00','PAID','ACTIVE'),
(178,'INV-2611-000178','INVOICE',58,'2026-11-30 11:00:00','DIRECT',NULL,6400,0,0,6400,'CREDIT',3200,'2026-12-14',NULL,1,'2026-11-30 11:00:00','PARTIAL','ACTIVE'),
(179,'INV-2611-000179','INVOICE',27,'2026-11-30 11:00:00','DIRECT',NULL,13700,0,0,13700,'CREDIT',13700,'2026-12-14',NULL,3,'2026-11-30 11:00:00','UNPAID','ACTIVE'),
(180,'INV-2611-000180','INVOICE',1,'2026-11-30 11:00:00','DIRECT',NULL,2200,100,0,2100,'CREDIT',1050.0,'2026-12-14',NULL,3,'2026-11-30 11:00:00','PAID','ACTIVE'),
(181,'INV-2611-000181','INVOICE',15,'2026-11-30 11:00:00','DIRECT',NULL,4400,0,0,4400,'IMMEDIATE',0,NULL,NULL,2,'2026-11-30 11:00:00','PAID','ACTIVE'),
(182,'INV-2611-000182','INVOICE',2,'2026-11-30 11:00:00','DIRECT',NULL,14300,0,0,14300,'IMMEDIATE',0,NULL,NULL,2,'2026-11-30 11:00:00','PAID','ACTIVE'),
(183,'INV-2611-000183','INVOICE',55,'2026-11-30 11:00:00','DIRECT',NULL,4400,0,0,4400,'CREDIT',2200,'2026-12-14',NULL,2,'2026-11-30 11:00:00','PARTIAL','ACTIVE'),
(184,'INV-2611-000184','INVOICE',34,'2026-11-30 11:00:00','DIRECT',NULL,2400,100,0,2300,'CREDIT',2300,'2026-12-14',NULL,3,'2026-11-30 11:00:00','UNPAID','ACTIVE'),
(185,'INV-2611-000185','INVOICE',24,'2026-11-30 11:00:00','DIRECT',NULL,6100,0,0,6100,'CREDIT',3050.0,'2026-12-14',NULL,3,'2026-11-30 11:00:00','PAID','ACTIVE'),
(186,'QUT-2611-000186','QUOTATION',21,'2026-11-30 11:00:00','DIRECT',NULL,2400,0,0,2400,'IMMEDIATE',0,NULL,'2026-12-30',1,'2026-11-30 11:00:00','UNPAID','ACTIVE'),
(187,'INV-2611-000187','INVOICE',21,'2026-11-30 11:00:00','QUT',186,2400,0,0,2400,'IMMEDIATE',0,NULL,NULL,1,'2026-11-30 11:00:00','PAID','ACTIVE'),
(188,'QUT-2611-000188','QUOTATION',56,'2026-11-30 11:00:00','DIRECT',NULL,5050,0,0,5050,'IMMEDIATE',0,NULL,'2026-12-30',2,'2026-11-30 11:00:00','UNPAID','ACTIVE'),
(189,'QUT-2611-000189','QUOTATION',4,'2026-11-30 11:00:00','DIRECT',NULL,2800,0,0,2800,'IMMEDIATE',0,NULL,'2026-12-30',2,'2026-11-30 11:00:00','UNPAID','ACTIVE'),
(190,'INV-2611-000190','INVOICE',34,'2026-11-30 11:00:00','JOB',41,5600,100,0,5500,'IMMEDIATE',0,NULL,NULL,1,'2026-11-30 11:00:00','PAID','ACTIVE'),
(191,'INV-2611-000191','INVOICE',24,'2026-11-30 11:00:00','JOB',42,8600,0,0,8600,'IMMEDIATE',0,NULL,NULL,3,'2026-11-30 11:00:00','PAID','ACTIVE'),
(192,'INV-2611-000192','INVOICE',58,'2026-11-30 11:00:00','ORD',41,8400,100,350,8650,'IMMEDIATE',0,NULL,NULL,3,'2026-11-30 11:00:00','PAID','ACTIVE'),
(193,'INV-2611-000193','INVOICE',16,'2026-11-30 11:00:00','ORD',42,7800,0,0,7800,'IMMEDIATE',0,NULL,NULL,1,'2026-11-30 11:00:00','PAID','ACTIVE'),
(194,'INV-2612-000194','INVOICE',3,'2026-12-01 11:00:00','DIRECT',NULL,8800,100,0,8700,'IMMEDIATE',0,NULL,NULL,2,'2026-12-01 11:00:00','PAID','ACTIVE'),
(195,'INV-2612-000195','INVOICE',59,'2026-12-01 11:00:00','DIRECT',NULL,2200,0,0,2200,'IMMEDIATE',0,NULL,NULL,1,'2026-12-01 11:00:00','PAID','ACTIVE'),
(196,'INV-2612-000196','INVOICE',26,'2026-12-01 11:00:00','DIRECT',NULL,5600,0,0,5600,'CREDIT',2800,'2026-12-15',NULL,3,'2026-12-01 11:00:00','PARTIAL','ACTIVE'),
(197,'INV-2612-000197','INVOICE',37,'2026-12-01 11:00:00','DIRECT',NULL,5400,0,0,5400,'CREDIT',5400,'2026-12-15',NULL,1,'2026-12-01 11:00:00','UNPAID','ACTIVE'),
(198,'INV-2612-000198','INVOICE',55,'2026-12-01 11:00:00','DIRECT',NULL,1100,100,0,1000,'CREDIT',500.0,'2026-12-15',NULL,3,'2026-12-01 11:00:00','PAID','ACTIVE'),
(199,'INV-2612-000199','INVOICE',16,'2026-12-01 11:00:00','DIRECT',NULL,8900,0,0,8900,'IMMEDIATE',0,NULL,NULL,2,'2026-12-01 11:00:00','PAID','ACTIVE'),
(200,'INV-2612-000200','INVOICE',19,'2026-12-01 11:00:00','DIRECT',NULL,5050,0,0,5050,'IMMEDIATE',0,NULL,NULL,2,'2026-12-01 11:00:00','PAID','ACTIVE'),
(201,'INV-2612-000201','INVOICE',46,'2026-12-01 11:00:00','DIRECT',NULL,8400,0,0,8400,'CREDIT',4200,'2026-12-15',NULL,3,'2026-12-01 11:00:00','PARTIAL','ACTIVE'),
(202,'INV-2612-000202','INVOICE',62,'2026-12-01 11:00:00','DIRECT',NULL,6400,100,0,6300,'CREDIT',6300,'2026-12-15',NULL,2,'2026-12-01 11:00:00','UNPAID','ACTIVE'),
(203,'INV-2612-000203','INVOICE',15,'2026-12-01 11:00:00','DIRECT',NULL,5250,0,0,5250,'CREDIT',2625.0,'2026-12-15',NULL,3,'2026-12-01 11:00:00','PAID','ACTIVE');
INSERT INTO `inv_header` (`id`,`inv_no`,`doc_type`,`customer_id`,`date`,`reference`,`reference_id`,`gross_total`,`discount`,`delivery_charges`,`net_total`,`settlement`,`credit_amount`,`due_date`,`quote_expiry_date`,`user_id`,`created_at`,`payment_state`,`state`) VALUES
(204,'QUT-2612-000204','QUOTATION',19,'2026-12-01 11:00:00','DIRECT',NULL,1250,0,0,1250,'IMMEDIATE',0,NULL,'2026-12-31',1,'2026-12-01 11:00:00','UNPAID','ACTIVE'),
(205,'QUT-2612-000205','QUOTATION',48,'2026-12-01 11:00:00','DIRECT',NULL,8300,0,0,8300,'IMMEDIATE',0,NULL,'2026-12-31',1,'2026-12-01 11:00:00','UNPAID','ACTIVE'),
(206,'QUT-2612-000206','QUOTATION',15,'2026-12-01 11:00:00','DIRECT',NULL,1250,0,0,1250,'IMMEDIATE',0,NULL,'2026-12-31',2,'2026-12-01 11:00:00','UNPAID','ACTIVE'),
(207,'INV-2612-000207','INVOICE',56,'2026-12-01 11:00:00','JOB',45,3000,100,0,2900,'IMMEDIATE',0,NULL,NULL,1,'2026-12-01 11:00:00','PAID','ACTIVE'),
(208,'INV-2612-000208','INVOICE',20,'2026-12-01 11:00:00','JOB',46,7800,0,0,7800,'CREDIT',3900,'2026-12-15',NULL,2,'2026-12-01 11:00:00','PARTIAL','ACTIVE'),
(209,'INV-2612-000209','INVOICE',45,'2026-12-01 11:00:00','ORD',45,4400,100,350,4650,'IMMEDIATE',0,NULL,NULL,2,'2026-12-01 11:00:00','PAID','ACTIVE'),
(210,'INV-2612-000210','INVOICE',64,'2026-12-01 11:00:00','ORD',46,4700,0,0,4700,'CREDIT',2350,'2026-12-15',NULL,2,'2026-12-01 11:00:00','PARTIAL','ACTIVE'),
(211,'INV-2612-000211','INVOICE',60,'2026-12-02 11:00:00','DIRECT',NULL,11200,100,0,11100,'IMMEDIATE',0,NULL,NULL,1,'2026-12-02 11:00:00','PAID','ACTIVE'),
(213,'INV-2612-000213','INVOICE',73,'2026-12-02 11:00:00','DIRECT',NULL,8900,0,0,8900,'CREDIT',4450,'2026-12-16',NULL,3,'2026-12-02 11:00:00','PARTIAL','ACTIVE'),
(214,'INV-2612-000214','INVOICE',63,'2026-12-02 11:00:00','DIRECT',NULL,8700,0,0,8700,'CREDIT',8700,'2026-12-16',NULL,3,'2026-12-02 11:00:00','UNPAID','ACTIVE'),
(215,'INV-2612-000215','INVOICE',41,'2026-12-02 11:00:00','DIRECT',NULL,1500,100,0,1400,'CREDIT',700.0,'2026-12-16',NULL,2,'2026-12-02 11:00:00','PAID','ACTIVE'),
(216,'INV-2612-000216','INVOICE',62,'2026-12-02 11:00:00','DIRECT',NULL,1500,0,0,1500,'IMMEDIATE',0,NULL,NULL,2,'2026-12-02 11:00:00','PAID','ACTIVE'),
(217,'INV-2612-000217','INVOICE',23,'2026-12-02 11:00:00','DIRECT',NULL,10800,0,0,10800,'IMMEDIATE',0,NULL,NULL,3,'2026-12-02 11:00:00','PAID','ACTIVE'),
(218,'INV-2612-000218','INVOICE',35,'2026-12-02 11:00:00','DIRECT',NULL,400,0,0,400,'CREDIT',200,'2026-12-16',NULL,1,'2026-12-02 11:00:00','PARTIAL','ACTIVE'),
(219,'INV-2612-000219','INVOICE',34,'2026-12-02 11:00:00','DIRECT',NULL,1700,100,0,1600,'CREDIT',1600,'2026-12-16',NULL,2,'2026-12-02 11:00:00','UNPAID','ACTIVE'),
(220,'INV-2612-000220','INVOICE',46,'2026-12-02 11:00:00','DIRECT',NULL,5300,0,0,5300,'CREDIT',2650.0,'2026-12-16',NULL,2,'2026-12-02 11:00:00','PAID','ACTIVE'),
(221,'QUT-2612-000221','QUOTATION',6,'2026-12-02 11:00:00','DIRECT',NULL,5600,0,0,5600,'IMMEDIATE',0,NULL,'2027-01-01',3,'2026-12-02 11:00:00','UNPAID','ACTIVE'),
(222,'INV-2612-000222','INVOICE',6,'2026-12-02 11:00:00','QUT',221,5600,0,0,5600,'IMMEDIATE',0,NULL,NULL,3,'2026-12-02 11:00:00','PAID','ACTIVE'),
(223,'QUT-2612-000223','QUOTATION',48,'2026-12-02 11:00:00','DIRECT',NULL,6500,0,0,6500,'IMMEDIATE',0,NULL,'2027-01-01',3,'2026-12-02 11:00:00','UNPAID','ACTIVE'),
(224,'QUT-2612-000224','QUOTATION',62,'2026-12-02 11:00:00','DIRECT',NULL,5000,0,0,5000,'IMMEDIATE',0,NULL,'2027-01-01',1,'2026-12-02 11:00:00','UNPAID','ACTIVE'),
(225,'INV-2612-000225','INVOICE',16,'2026-12-02 11:00:00','JOB',49,8900,100,0,8800,'CREDIT',3300,'2026-12-16',NULL,1,'2026-12-02 11:00:00','PARTIAL','ACTIVE'),
(226,'INV-2612-000226','INVOICE',51,'2026-12-02 11:00:00','JOB',50,15300,0,0,15300,'IMMEDIATE',0,NULL,NULL,2,'2026-12-02 11:00:00','PAID','ACTIVE'),
(227,'INV-2612-000227','INVOICE',60,'2026-12-02 11:00:00','ORD',49,4800,100,350,5050,'CREDIT',1938,'2026-12-16',NULL,1,'2026-12-02 11:00:00','PARTIAL','ACTIVE'),
(228,'INV-2612-000228','INVOICE',65,'2026-12-02 11:00:00','ORD',50,8600,0,0,8600,'IMMEDIATE',0,NULL,NULL,3,'2026-12-02 11:00:00','PAID','ACTIVE'),
(229,'INV-2612-000229','INVOICE',20,'2026-12-03 11:00:00','DIRECT',NULL,8900,100,0,8800,'IMMEDIATE',0,NULL,NULL,2,'2026-12-03 11:00:00','PAID','ACTIVE'),
(230,'INV-2612-000230','INVOICE',22,'2026-12-03 11:00:00','DIRECT',NULL,850,0,0,850,'IMMEDIATE',0,NULL,NULL,3,'2026-12-03 11:00:00','PAID','ACTIVE'),
(231,'INV-2612-000231','INVOICE',49,'2026-12-03 11:00:00','DIRECT',NULL,1500,0,0,1500,'CREDIT',750,'2026-12-17',NULL,2,'2026-12-03 11:00:00','PARTIAL','ACTIVE'),
(232,'INV-2612-000232','INVOICE',11,'2026-12-03 11:00:00','DIRECT',NULL,11300,0,0,11300,'CREDIT',11300,'2026-12-17',NULL,2,'2026-12-03 11:00:00','UNPAID','ACTIVE'),
(233,'INV-2612-000233','INVOICE',45,'2026-12-03 11:00:00','DIRECT',NULL,8900,100,0,8800,'CREDIT',0,'2026-12-17',NULL,1,'2026-12-03 11:00:00','PAID','ACTIVE'),
(234,'INV-2612-000234','INVOICE',5,'2026-12-03 11:00:00','DIRECT',NULL,850,0,0,850,'IMMEDIATE',0,NULL,NULL,2,'2026-12-03 11:00:00','PAID','ACTIVE'),
(235,'INV-2612-000235','INVOICE',19,'2026-12-03 11:00:00','DIRECT',NULL,11400,0,0,11400,'IMMEDIATE',0,NULL,NULL,3,'2026-12-03 11:00:00','PAID','ACTIVE'),
(236,'INV-2612-000236','INVOICE',14,'2026-12-03 11:00:00','DIRECT',NULL,3800,0,0,3800,'CREDIT',1900,'2026-12-17',NULL,3,'2026-12-03 11:00:00','PARTIAL','ACTIVE'),
(237,'INV-2612-000237','INVOICE',14,'2026-12-03 11:00:00','DIRECT',NULL,6400,100,0,6300,'CREDIT',6300,'2026-12-17',NULL,2,'2026-12-03 11:00:00','UNPAID','ACTIVE'),
(238,'INV-2612-000238','INVOICE',41,'2026-12-03 11:00:00','DIRECT',NULL,11100,0,0,11100,'CREDIT',0,'2026-12-17',NULL,1,'2026-12-03 11:00:00','PAID','ACTIVE'),
(239,'QUT-2612-000239','QUOTATION',4,'2026-12-03 11:00:00','DIRECT',NULL,3000,0,0,3000,'IMMEDIATE',0,NULL,'2027-01-02',3,'2026-12-03 11:00:00','UNPAID','ACTIVE'),
(240,'QUT-2612-000240','QUOTATION',14,'2026-12-03 11:00:00','DIRECT',NULL,4700,0,0,4700,'IMMEDIATE',0,NULL,'2027-01-02',3,'2026-12-03 11:00:00','UNPAID','ACTIVE'),
(241,'QUT-2612-000241','QUOTATION',65,'2026-12-03 11:00:00','DIRECT',NULL,4400,0,0,4400,'IMMEDIATE',0,NULL,'2027-01-02',1,'2026-12-03 11:00:00','UNPAID','ACTIVE');
INSERT INTO `inv_header` (`id`,`inv_no`,`doc_type`,`customer_id`,`date`,`reference`,`reference_id`,`gross_total`,`discount`,`delivery_charges`,`net_total`,`settlement`,`credit_amount`,`due_date`,`quote_expiry_date`,`user_id`,`created_at`,`payment_state`,`state`,`updated_at`) VALUES
(2,'INV-2611-000002','INVOICE',2,'2026-11-20 11:00:00','DIRECT',NULL,2300,0,0,2300,'IMMEDIATE',0,NULL,NULL,1,'2026-11-20 11:00:00','PAID','VOID','2026-11-20 14:00:00'),
(72,'INV-2611-000072','INVOICE',4,'2026-11-24 11:00:00','DIRECT',NULL,1700,0,0,1700,'IMMEDIATE',0,NULL,NULL,1,'2026-11-24 11:00:00','PAID','VOID','2026-11-24 14:00:00'),
(142,'INV-2611-000142','INVOICE',28,'2026-11-28 11:00:00','DIRECT',NULL,850,0,0,850,'IMMEDIATE',0,NULL,NULL,2,'2026-11-28 11:00:00','PAID','VOID','2026-11-28 14:00:00'),
(212,'INV-2612-000212','INVOICE',31,'2026-12-02 11:00:00','DIRECT',NULL,5600,0,0,5600,'IMMEDIATE',0,NULL,NULL,1,'2026-12-02 11:00:00','PAID','VOID','2026-12-02 14:00:00');
INSERT INTO `inv_details` (`id`,`header_id`,`item_id`,`unit_cost`,`quantity`,`line_total`,`created_at`,`unit_selling`,`warranty_id`,`warranty_name`,`warranty_end_date`,`item_name`) VALUES
(1,1,15,0,1,3200,'2026-11-20 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(2,1,10,6700,1,8900,'2026-11-20 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-20','SSD 256GB'),
(3,2,24,1300,1,2300,'2026-11-20 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(4,3,13,0,2,3000,'2026-11-20 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(5,4,24,1300,2,4600,'2026-11-20 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(6,4,20,200,1,400,'2026-11-20 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(7,5,10,6700,1,8900,'2026-11-20 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-20','SSD 256GB'),
(8,6,24,1300,2,4600,'2026-11-20 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(9,7,8,1400,1,2200,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(10,7,21,250,2,1100,'2026-11-20 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(11,8,23,650,2,2400,'2026-11-20 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(12,9,25,0,1,2200,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(13,10,21,250,1,550,'2026-11-20 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(14,10,9,2100,1,3200,'2026-11-20 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(15,11,14,0,2,5000,'2026-11-20 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(16,12,14,0,2,5000,'2026-11-20 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(17,13,25,0,2,4400,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(18,13,18,960,2,5600,'2026-11-20 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(19,14,25,0,2,4400,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(20,15,18,960,1,2800,'2026-11-20 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(21,16,15,0,2,6400,'2026-11-20 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(22,16,10,6700,1,8900,'2026-11-20 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-20','SSD 256GB'),
(23,17,24,1300,2,4600,'2026-11-20 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(24,18,7,450,2,1700,'2026-11-20 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(25,18,8,1400,1,2200,'2026-11-20 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(26,19,7,450,2,1700,'2026-11-21 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(27,19,18,960,2,5600,'2026-11-21 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(28,20,14,0,1,2500,'2026-11-21 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(29,21,15,0,2,6400,'2026-11-21 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(30,22,15,0,1,3200,'2026-11-21 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(31,22,11,10500,1,13900,'2026-11-21 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-21','SSD 512GB'),
(32,23,7,450,2,1700,'2026-11-21 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(33,24,17,785,1,2400,'2026-11-21 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(34,25,18,960,2,5600,'2026-11-21 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(35,25,8,1400,2,4400,'2026-11-21 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(36,26,16,400.0,2,2500,'2026-11-21 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(37,27,16,400.0,1,1250,'2026-11-21 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(38,28,12,900,1,1500,'2026-11-21 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(39,28,24,1300,2,4600,'2026-11-21 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(40,29,22,630.0,2,3800,'2026-11-21 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(41,30,19,1650,2,8400,'2026-11-21 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(42,30,9,2100,2,6400,'2026-11-21 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(43,31,13,0,1,1500,'2026-11-21 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(44,32,7,450,1,850,'2026-11-21 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(45,33,7,450,1,850,'2026-11-21 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(46,33,22,630.0,1,1900,'2026-11-21 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(47,34,8,1400,2,4400,'2026-11-21 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(48,35,12,900,1,1500,'2026-11-21 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(49,35,19,1650,2,8400,'2026-11-21 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(50,36,21,250,1,550,'2026-11-22 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(51,36,25,0,1,2200,'2026-11-22 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(52,37,12,900,2,3000,'2026-11-22 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(53,38,24,1300,2,4600,'2026-11-22 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(54,39,13,0,1,1500,'2026-11-22 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(55,39,7,450,2,1700,'2026-11-22 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(56,40,13,0,1,1500,'2026-11-22 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(57,41,16,400.0,1,1250,'2026-11-22 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(58,42,18,960,2,5600,'2026-11-22 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(59,42,7,450,1,850,'2026-11-22 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(60,43,14,0,2,5000,'2026-11-22 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(61,44,18,960,2,5600,'2026-11-22 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(62,45,8,1400,2,4400,'2026-11-22 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(63,45,23,650,2,2400,'2026-11-22 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(64,46,15,0,2,6400,'2026-11-22 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(65,47,15,0,2,6400,'2026-11-22 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(66,48,16,400.0,2,2500,'2026-11-22 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(67,48,14,0,1,2500,'2026-11-22 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(68,49,14,0,1,2500,'2026-11-22 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(69,50,15,0,1,3200,'2026-11-22 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(70,51,14,0,1,2500,'2026-11-22 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(71,51,15,0,1,3200,'2026-11-22 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(72,52,24,1300,1,2300,'2026-11-22 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(73,53,16,400.0,1,1250,'2026-11-22 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(74,53,19,1650,1,4200,'2026-11-22 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(75,54,24,1300,1,2300,'2026-11-23 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(76,54,13,0,2,3000,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(77,55,7,450,2,1700,'2026-11-23 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(78,56,16,400.0,2,2500,'2026-11-23 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(79,57,20,200,2,800,'2026-11-23 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(80,57,24,1300,2,4600,'2026-11-23 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(81,58,13,0,2,3000,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(82,59,16,400.0,1,1250,'2026-11-23 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(83,60,8,1400,1,2200,'2026-11-23 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(84,60,11,10500,1,13900,'2026-11-23 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-23','SSD 512GB'),
(85,61,18,960,1,2800,'2026-11-23 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(86,62,16,400.0,1,1250,'2026-11-23 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(87,63,8,1400,2,4400,'2026-11-23 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(88,63,12,900,2,3000,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(89,64,7,450,1,850,'2026-11-23 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(90,65,8,1400,1,2200,'2026-11-23 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(91,65,25,0,2,4400,'2026-11-23 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(92,66,15,0,1,3200,'2026-11-23 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(93,67,16,400.0,1,1250,'2026-11-23 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(94,68,22,630.0,2,3800,'2026-11-23 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(95,68,17,785,2,4800,'2026-11-23 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(96,69,12,900,2,3000,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(97,70,12,900,1,1500,'2026-11-23 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(98,70,22,630.0,2,3800,'2026-11-23 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(99,71,21,250,1,550,'2026-11-24 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(100,71,11,10500,1,13900,'2026-11-24 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-24','SSD 512GB'),
(101,72,7,450,2,1700,'2026-11-24 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(102,73,20,200,1,400,'2026-11-24 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(103,74,20,200,2,800,'2026-11-24 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(104,74,11,10500,1,13900,'2026-11-24 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-24','SSD 512GB'),
(105,75,8,1400,2,4400,'2026-11-24 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(106,76,24,1300,1,2300,'2026-11-24 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(107,77,14,0,1,2500,'2026-11-24 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(108,77,18,960,2,5600,'2026-11-24 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(109,78,24,1300,2,4600,'2026-11-24 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(110,79,25,0,2,4400,'2026-11-24 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(111,80,22,630.0,1,1900,'2026-11-24 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(112,80,8,1400,2,4400,'2026-11-24 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(113,81,15,0,1,3200,'2026-11-24 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(114,82,15,0,1,3200,'2026-11-24 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(115,83,8,1400,1,2200,'2026-11-24 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(116,83,14,0,1,2500,'2026-11-24 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(117,84,14,0,1,2500,'2026-11-24 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(118,85,22,630.0,2,3800,'2026-11-24 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(119,86,14,0,1,2500,'2026-11-24 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(120,86,16,400.0,2,2500,'2026-11-24 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(121,87,17,785,1,2400,'2026-11-24 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(122,88,23,650,1,1200,'2026-11-24 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(123,88,17,785,2,4800,'2026-11-24 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(124,89,18,960,2,5600,'2026-11-25 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(125,89,23,650,1,1200,'2026-11-25 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(126,90,14,0,2,5000,'2026-11-25 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(127,91,8,1400,1,2200,'2026-11-25 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(128,92,17,785,2,4800,'2026-11-25 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(129,92,22,630.0,2,3800,'2026-11-25 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(130,93,16,400.0,1,1250,'2026-11-25 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(131,94,10,6700,1,8900,'2026-11-25 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-25','SSD 256GB'),
(132,95,9,2100,2,6400,'2026-11-25 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(133,95,20,200,1,400,'2026-11-25 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(134,96,10,6700,1,8900,'2026-11-25 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-25','SSD 256GB'),
(135,97,23,650,2,2400,'2026-11-25 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(136,98,24,1300,1,2300,'2026-11-25 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(137,98,22,630.0,2,3800,'2026-11-25 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(138,99,9,2100,1,3200,'2026-11-25 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(139,100,19,1650,1,4200,'2026-11-25 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(140,100,8,1400,1,2200,'2026-11-25 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(141,101,25,0,1,2200,'2026-11-25 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(142,102,17,785,1,2400,'2026-11-25 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(143,103,15,0,2,6400,'2026-11-25 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(144,103,22,630.0,2,3800,'2026-11-25 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(145,104,23,650,1,1200,'2026-11-25 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(146,105,9,2100,2,6400,'2026-11-25 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(147,105,17,785,2,4800,'2026-11-25 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(148,106,12,900,2,3000,'2026-11-26 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(149,106,7,450,2,1700,'2026-11-26 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(150,107,9,2100,1,3200,'2026-11-26 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(151,108,24,1300,1,2300,'2026-11-26 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(152,109,15,0,2,6400,'2026-11-26 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(153,109,20,200,2,800,'2026-11-26 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(154,110,15,0,1,3200,'2026-11-26 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(155,111,25,0,2,4400,'2026-11-26 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(156,112,22,630.0,2,3800,'2026-11-26 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(157,112,10,6700,1,8900,'2026-11-26 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-26','SSD 256GB'),
(158,113,24,1300,2,4600,'2026-11-26 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(159,114,7,450,2,1700,'2026-11-26 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(160,115,7,450,2,1700,'2026-11-26 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(161,115,16,400.0,1,1250,'2026-11-26 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(162,116,25,0,1,2200,'2026-11-26 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(163,117,25,0,1,2200,'2026-11-26 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(164,118,7,450,1,850,'2026-11-26 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(165,118,14,0,1,2500,'2026-11-26 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(166,119,16,400.0,1,1250,'2026-11-26 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(167,120,15,0,1,3200,'2026-11-26 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(168,121,19,1650,1,4200,'2026-11-26 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(169,121,16,400.0,2,2500,'2026-11-26 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(170,122,16,400.0,1,1250,'2026-11-26 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(171,123,22,630.0,2,3800,'2026-11-26 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(172,123,8,1400,2,4400,'2026-11-26 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(173,124,17,785,1,2400,'2026-11-27 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(174,124,15,0,2,6400,'2026-11-27 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(175,125,15,0,2,6400,'2026-11-27 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(176,126,16,400.0,2,2500,'2026-11-27 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(177,127,20,200,2,800,'2026-11-27 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(178,127,18,960,1,2800,'2026-11-27 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(179,128,20,200,2,800,'2026-11-27 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(180,129,13,0,2,3000,'2026-11-27 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(181,130,25,0,2,4400,'2026-11-27 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(182,130,20,200,1,400,'2026-11-27 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(183,131,23,650,2,2400,'2026-11-27 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(184,132,10,6700,1,8900,'2026-11-27 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-27','SSD 256GB'),
(185,133,21,250,1,550,'2026-11-27 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(186,133,16,400.0,2,2500,'2026-11-27 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(187,134,14,0,2,5000,'2026-11-27 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(188,135,13,0,2,3000,'2026-11-27 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(189,135,19,1650,1,4200,'2026-11-27 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(190,136,9,2100,2,6400,'2026-11-27 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(191,137,15,0,2,6400,'2026-11-27 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(192,138,7,450,1,850,'2026-11-27 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(193,138,10,6700,1,8900,'2026-11-27 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-27','SSD 256GB'),
(194,139,8,1400,2,4400,'2026-11-27 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(195,140,7,450,1,850,'2026-11-27 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(196,140,16,400.0,1,1250,'2026-11-27 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(197,141,22,630.0,1,1900,'2026-11-28 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(198,141,25,0,2,4400,'2026-11-28 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(199,142,7,450,1,850,'2026-11-28 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(200,143,24,1300,1,2300,'2026-11-28 10:00:00',2300,NULL,NULL,NULL,'USB Hub');
INSERT INTO `inv_details` (`id`,`header_id`,`item_id`,`unit_cost`,`quantity`,`line_total`,`created_at`,`unit_selling`,`warranty_id`,`warranty_name`,`warranty_end_date`,`item_name`) VALUES
(201,144,11,10500,1,13900,'2026-11-28 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-28','SSD 512GB'),
(202,144,19,1650,1,4200,'2026-11-28 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(203,145,14,0,1,2500,'2026-11-28 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(204,146,20,200,1,400,'2026-11-28 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(205,147,12,900,1,1500,'2026-11-28 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(206,147,8,1400,2,4400,'2026-11-28 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(207,148,13,0,1,1500,'2026-11-28 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(208,149,20,200,1,400,'2026-11-28 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(209,150,8,1400,2,4400,'2026-11-28 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(210,150,14,0,2,5000,'2026-11-28 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(211,151,17,785,2,4800,'2026-11-28 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(212,152,17,785,2,4800,'2026-11-28 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(213,153,18,960,2,5600,'2026-11-28 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(214,153,14,0,2,5000,'2026-11-28 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(215,154,25,0,1,2200,'2026-11-28 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(216,155,13,0,1,1500,'2026-11-28 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(217,156,17,785,1,2400,'2026-11-28 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(218,156,16,400.0,1,1250,'2026-11-28 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(219,157,7,450,2,1700,'2026-11-28 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(220,158,9,2100,1,3200,'2026-11-28 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(221,158,7,450,2,1700,'2026-11-28 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(222,159,24,1300,1,2300,'2026-11-29 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(223,159,18,960,2,5600,'2026-11-29 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(224,160,25,0,1,2200,'2026-11-29 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(225,161,23,650,2,2400,'2026-11-29 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(226,162,8,1400,2,4400,'2026-11-29 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(227,162,15,0,2,6400,'2026-11-29 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(228,163,15,0,2,6400,'2026-11-29 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(229,164,7,450,2,1700,'2026-11-29 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(230,165,13,0,1,1500,'2026-11-29 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(231,165,10,6700,1,8900,'2026-11-29 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-29','SSD 256GB'),
(232,166,24,1300,2,4600,'2026-11-29 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(233,167,11,10500,1,13900,'2026-11-29 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-29','SSD 512GB'),
(234,168,7,450,1,850,'2026-11-29 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(235,168,16,400.0,2,2500,'2026-11-29 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(236,169,7,450,1,850,'2026-11-29 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(237,170,17,785,1,2400,'2026-11-29 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(238,170,16,400.0,2,2500,'2026-11-29 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(239,171,14,0,2,5000,'2026-11-29 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(240,172,15,0,2,6400,'2026-11-29 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(241,173,7,450,2,1700,'2026-11-29 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(242,173,19,1650,1,4200,'2026-11-29 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(243,174,22,630.0,1,1900,'2026-11-29 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(244,175,8,1400,2,4400,'2026-11-29 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(245,175,10,6700,1,8900,'2026-11-29 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-29','SSD 256GB'),
(246,176,20,200,1,400,'2026-11-30 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(247,176,19,1650,2,8400,'2026-11-30 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(248,177,13,0,2,3000,'2026-11-30 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(249,178,15,0,2,6400,'2026-11-30 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(250,179,10,6700,1,8900,'2026-11-30 10:00:00',8900,4,'1 Year Supplier Warranty','2027-11-30','SSD 256GB'),
(251,179,17,785,2,4800,'2026-11-30 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(252,180,8,1400,1,2200,'2026-11-30 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(253,181,8,1400,2,4400,'2026-11-30 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(254,182,20,200,1,400,'2026-11-30 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(255,182,11,10500,1,13900,'2026-11-30 10:00:00',13900,4,'1 Year Supplier Warranty','2027-11-30','SSD 512GB'),
(256,183,8,1400,2,4400,'2026-11-30 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(257,184,17,785,1,2400,'2026-11-30 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(258,185,12,900,1,1500,'2026-11-30 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(259,185,24,1300,2,4600,'2026-11-30 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(260,186,17,785,1,2400,'2026-11-30 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(261,187,17,785,1,2400,'2026-11-30 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(262,188,7,450,1,850,'2026-11-30 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(263,188,19,1650,1,4200,'2026-11-30 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(264,189,18,960,1,2800,'2026-11-30 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(265,190,18,960,2,5600,'2026-11-30 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(266,191,22,630.0,2,3800,'2026-11-30 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(267,191,17,785,2,4800,'2026-11-30 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(268,192,19,1650,2,8400,'2026-11-30 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(269,193,9,2100,1,3200,'2026-11-30 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(270,193,24,1300,2,4600,'2026-11-30 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(271,194,25,0,2,4400,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(272,194,8,1400,2,4400,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(273,195,8,1400,1,2200,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(274,196,18,960,2,5600,'2026-12-01 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(275,197,20,200,2,800,'2026-12-01 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(276,197,24,1300,2,4600,'2026-12-01 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(277,198,21,250,2,1100,'2026-12-01 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(278,199,10,6700,1,8900,'2026-12-01 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-01','SSD 256GB'),
(279,200,22,630.0,2,3800,'2026-12-01 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(280,200,16,400.0,1,1250,'2026-12-01 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(281,201,19,1650,2,8400,'2026-12-01 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(282,202,9,2100,2,6400,'2026-12-01 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(283,203,7,450,1,850,'2026-12-01 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(284,203,8,1400,2,4400,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(285,204,16,400.0,1,1250,'2026-12-01 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(286,205,15,0,2,6400,'2026-12-01 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(287,205,22,630.0,1,1900,'2026-12-01 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(288,206,16,400.0,1,1250,'2026-12-01 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(289,207,13,0,2,3000,'2026-12-01 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(290,208,18,960,1,2800,'2026-12-01 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(291,208,14,0,2,5000,'2026-12-01 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(292,209,8,1400,2,4400,'2026-12-01 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(293,210,22,630.0,1,1900,'2026-12-01 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(294,210,18,960,1,2800,'2026-12-01 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(295,211,24,1300,1,2300,'2026-12-02 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(296,211,10,6700,1,8900,'2026-12-02 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-02','SSD 256GB'),
(297,212,18,960,2,5600,'2026-12-02 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(298,213,10,6700,1,8900,'2026-12-02 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-02','SSD 256GB'),
(299,214,9,2100,2,6400,'2026-12-02 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(300,214,24,1300,1,2300,'2026-12-02 10:00:00',2300,NULL,NULL,NULL,'USB Hub'),
(301,215,13,0,1,1500,'2026-12-02 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(302,216,13,0,1,1500,'2026-12-02 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(303,217,23,650,2,2400,'2026-12-02 10:00:00',1200,NULL,NULL,NULL,'HDMI Cable'),
(304,217,19,1650,2,8400,'2026-12-02 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(305,218,20,200,1,400,'2026-12-02 10:00:00',400,NULL,NULL,NULL,'Desk Notebook'),
(306,219,7,450,2,1700,'2026-12-02 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(307,220,19,1650,1,4200,'2026-12-02 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(308,220,21,250,2,1100,'2026-12-02 10:00:00',550,NULL,NULL,NULL,'Mouse Pad'),
(309,221,18,960,2,5600,'2026-12-02 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(310,222,18,960,2,5600,'2026-12-02 10:00:00',2800,NULL,NULL,NULL,'Double Frame Gift'),
(311,223,14,0,2,5000,'2026-12-02 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(312,223,13,0,1,1500,'2026-12-02 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(313,224,14,0,2,5000,'2026-12-02 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(314,225,10,6700,1,8900,'2026-12-02 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-02','SSD 256GB'),
(315,226,15,0,2,6400,'2026-12-02 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(316,226,10,6700,1,8900,'2026-12-02 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-02','SSD 256GB'),
(317,227,17,785,2,4800,'2026-12-02 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(318,228,8,1400,2,4400,'2026-12-02 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(319,228,19,1650,1,4200,'2026-12-02 10:00:00',4200,NULL,NULL,NULL,'Premium Photo Gift'),
(320,229,9,2100,2,6400,'2026-12-03 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(321,229,14,0,1,2500,'2026-12-03 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(322,230,7,450,1,850,'2026-12-03 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(323,231,12,900,1,1500,'2026-12-03 10:00:00',1500,NULL,NULL,NULL,'USB Flash Drive'),
(324,232,10,6700,1,8900,'2026-12-03 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-03','SSD 256GB'),
(325,232,17,785,1,2400,'2026-12-03 10:00:00',2400,NULL,NULL,NULL,'A3 Framed Print'),
(326,233,10,6700,1,8900,'2026-12-03 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-03','SSD 256GB'),
(327,234,7,450,1,850,'2026-12-03 10:00:00',850,NULL,NULL,NULL,'USB Cable'),
(328,235,14,0,2,5000,'2026-12-03 10:00:00',2500,NULL,NULL,NULL,'Laptop Diagnostics'),
(329,235,15,0,2,6400,'2026-12-03 10:00:00',3200,NULL,NULL,NULL,'Software Setup'),
(330,236,22,630.0,2,3800,'2026-12-03 10:00:00',1900,NULL,NULL,NULL,'Photo Display Kit'),
(331,237,9,2100,2,6400,'2026-12-03 10:00:00',3200,NULL,NULL,NULL,'Keyboard'),
(332,238,10,6700,1,8900,'2026-12-03 10:00:00',8900,4,'1 Year Supplier Warranty','2027-12-03','SSD 256GB'),
(333,238,8,1400,1,2200,'2026-12-03 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse'),
(334,239,13,0,2,3000,'2026-12-03 10:00:00',1500,NULL,NULL,NULL,'Cleaning Service'),
(335,240,25,0,1,2200,'2026-12-03 10:00:00',2200,NULL,NULL,NULL,'Printer Setup'),
(336,240,16,400.0,2,2500,'2026-12-03 10:00:00',1250,NULL,NULL,NULL,'A4 Framed Print'),
(337,241,8,1400,2,4400,'2026-12-03 10:00:00',2200,NULL,NULL,NULL,'Wireless Mouse');
INSERT INTO `delivery` (`id`,`reference`,`reference_id`,`customer_id`,`customer_name`,`phone`,`address`,`city`,`province`,`cod`,`courier_id`,`tracking_no`,`weight`,`delivery_charges`,`created_at`,`state`) VALUES
(1,'ORD',1,6,'Riley Demo 006','0000000006','Demo Lane 6','Colombo','Western',0,1,'DEMO-TRACK-00001',0.8,350,'2026-11-20 10:00:00',1),
(2,'ORD',5,4,'Alex Demo 004','0000000004','Demo Lane 4','Kadawatha','Western',0,1,'DEMO-TRACK-00005',0.8,350,'2026-11-21 10:00:00',1),
(3,'ORD',9,9,'Cameron Demo 009','0000000009','Demo Lane 9','Kelaniya','Western',0,1,'DEMO-TRACK-00009',0.8,350,'2026-11-22 10:00:00',1),
(4,'ORD',13,24,'Avery Demo 024','0000000024','Demo Lane 24','Kelaniya','Western',0,1,'DEMO-TRACK-00013',0.8,350,'2026-11-23 10:00:00',1),
(5,'ORD',17,26,'Jamie Demo 026','0000000026','Demo Lane 26','Gampaha','Western',0,1,'DEMO-TRACK-00017',0.8,350,'2026-11-24 10:00:00',1),
(6,'ORD',21,10,'Robin Demo 010','0000000010','Demo Lane 10','Kadawatha','Western',0,1,'DEMO-TRACK-00021',0.8,350,'2026-11-25 10:00:00',1),
(7,'ORD',25,39,'Cameron Demo 039','0000000039','Demo Lane 39','Kadawatha','Western',0,1,'DEMO-TRACK-00025',0.8,350,'2026-11-26 10:00:00',1),
(8,'ORD',29,1,'Taylor Demo 001','0000000001','Demo Lane 1','Kelaniya','Western',0,1,'DEMO-TRACK-00029',0.8,350,'2026-11-27 10:00:00',1),
(9,'ORD',33,36,'Riley Demo 036','0000000036','Demo Lane 36','Kadawatha','Western',0,1,'DEMO-TRACK-00033',0.8,350,'2026-11-28 10:00:00',1),
(10,'ORD',37,37,'Avery Demo 037','0000000037','Demo Lane 37','Kadawatha','Western',0,1,'DEMO-TRACK-00037',0.8,350,'2026-11-29 10:00:00',1),
(11,'ORD',41,58,'Robin Demo 058','0000000058','Demo Lane 58','Kelaniya','Western',0,1,'DEMO-TRACK-00041',0.8,350,'2026-11-30 10:00:00',1),
(12,'ORD',45,45,'Avery Demo 045','0000000045','Demo Lane 45','Kadawatha','Western',0,1,'DEMO-TRACK-00045',0.8,350,'2026-12-01 10:00:00',1),
(13,'ORD',49,60,'Morgan Demo 060','0000000060','Demo Lane 60','Colombo','Western',0,1,'DEMO-TRACK-00049',0.8,350,'2026-12-02 10:00:00',1),
(14,'ORD',53,45,'Avery Demo 045','0000000045','Demo Lane 45','Kadawatha','Western',0,1,NULL,0.8,350,'2026-12-03 10:00:00',1);
INSERT INTO `trn_expenses` (`id`,`category`,`payee`,`description`,`amount`,`note`,`void_reason`,`user_id`,`created_at`,`updated_at`,`state`) VALUES
(1,'RENT','Demo Vendor 07','Demo rent expense',3750,'Synthetic test data',NULL,1,'2026-11-20 15:00:00',NULL,'ACTIVE'),
(2,'MARKETING','Demo Vendor 06','Demo marketing expense',7200,'Synthetic test data',NULL,1,'2026-11-20 15:00:00',NULL,'ACTIVE'),
(3,'MARKETING','Demo Vendor 03','Demo marketing expense',4350,'Synthetic test data',NULL,1,'2026-11-20 15:00:00',NULL,'ACTIVE'),
(4,'OTHER','Demo Vendor 11','Demo other expense',2750,'Synthetic test data','Duplicate demo entry',1,'2026-11-20 15:00:00','2026-11-20 16:00:00','VOID'),
(5,'MAINTENANCE','Demo Vendor 09','Demo maintenance expense',2950,'Synthetic test data',NULL,1,'2026-11-21 15:00:00',NULL,'ACTIVE'),
(6,'OFFICE','Demo Vendor 08','Demo office expense',3850,'Synthetic test data',NULL,1,'2026-11-21 15:00:00',NULL,'ACTIVE'),
(7,'DELIVERY','Demo Vendor 05','Demo delivery expense',6850,'Synthetic test data',NULL,1,'2026-11-21 15:00:00',NULL,'ACTIVE'),
(8,'SALARY','Demo Vendor 04','Demo salary expense',400,'Synthetic test data',NULL,1,'2026-11-21 15:00:00',NULL,'ACTIVE'),
(9,'TRANSPORT','Demo Vendor 07','Demo transport expense',2700,'Synthetic test data',NULL,1,'2026-11-22 15:00:00',NULL,'ACTIVE'),
(10,'SALARY','Demo Vendor 12','Demo salary expense',5900,'Synthetic test data',NULL,1,'2026-11-22 15:00:00',NULL,'ACTIVE'),
(11,'OTHER','Demo Vendor 02','Demo other expense',550,'Synthetic test data',NULL,1,'2026-11-22 15:00:00',NULL,'ACTIVE'),
(12,'MAINTENANCE','Demo Vendor 01','Demo maintenance expense',3150,'Synthetic test data',NULL,1,'2026-11-22 15:00:00',NULL,'ACTIVE'),
(13,'RENT','Demo Vendor 09','Demo rent expense',2350,'Synthetic test data',NULL,1,'2026-11-23 15:00:00',NULL,'ACTIVE'),
(14,'OTHER','Demo Vendor 07','Demo other expense',3450,'Synthetic test data',NULL,1,'2026-11-23 15:00:00',NULL,'ACTIVE'),
(15,'UTILITIES','Demo Vendor 01','Demo utilities expense',3800,'Synthetic test data',NULL,1,'2026-11-23 15:00:00',NULL,'ACTIVE'),
(16,'UTILITIES','Demo Vendor 02','Demo utilities expense',2200,'Synthetic test data',NULL,1,'2026-11-23 15:00:00',NULL,'ACTIVE'),
(17,'RENT','Demo Vendor 10','Demo rent expense',1750,'Synthetic test data',NULL,1,'2026-11-24 15:00:00',NULL,'ACTIVE'),
(18,'SALARY','Demo Vendor 11','Demo salary expense',4100,'Synthetic test data',NULL,1,'2026-11-24 15:00:00',NULL,'ACTIVE'),
(19,'MAINTENANCE','Demo Vendor 06','Demo maintenance expense',300,'Synthetic test data',NULL,1,'2026-11-24 15:00:00',NULL,'ACTIVE'),
(20,'MAINTENANCE','Demo Vendor 12','Demo maintenance expense',2000,'Synthetic test data','Duplicate demo entry',1,'2026-11-24 15:00:00','2026-11-24 16:00:00','VOID'),
(21,'OFFICE','Demo Vendor 12','Demo office expense',6050,'Synthetic test data',NULL,1,'2026-11-25 15:00:00',NULL,'ACTIVE'),
(22,'MARKETING','Demo Vendor 07','Demo marketing expense',3850,'Synthetic test data',NULL,1,'2026-11-25 15:00:00',NULL,'ACTIVE'),
(23,'TRANSPORT','Demo Vendor 11','Demo transport expense',2700,'Synthetic test data',NULL,1,'2026-11-25 15:00:00',NULL,'ACTIVE'),
(24,'OFFICE','Demo Vendor 08','Demo office expense',6300,'Synthetic test data',NULL,1,'2026-11-25 15:00:00',NULL,'ACTIVE'),
(25,'MAINTENANCE','Demo Vendor 07','Demo maintenance expense',7250,'Synthetic test data',NULL,1,'2026-11-26 15:00:00',NULL,'ACTIVE'),
(26,'RENT','Demo Vendor 06','Demo rent expense',7200,'Synthetic test data',NULL,1,'2026-11-26 15:00:00',NULL,'ACTIVE'),
(27,'MARKETING','Demo Vendor 05','Demo marketing expense',1500,'Synthetic test data',NULL,1,'2026-11-26 15:00:00',NULL,'ACTIVE'),
(28,'OFFICE','Demo Vendor 04','Demo office expense',7150,'Synthetic test data',NULL,1,'2026-11-26 15:00:00',NULL,'ACTIVE'),
(29,'SALARY','Demo Vendor 03','Demo salary expense',1750,'Synthetic test data',NULL,1,'2026-11-27 15:00:00',NULL,'ACTIVE'),
(30,'OTHER','Demo Vendor 11','Demo other expense',6500,'Synthetic test data',NULL,1,'2026-11-27 15:00:00',NULL,'ACTIVE'),
(31,'SALARY','Demo Vendor 04','Demo salary expense',3150,'Synthetic test data',NULL,1,'2026-11-27 15:00:00',NULL,'ACTIVE'),
(32,'TRANSPORT','Demo Vendor 04','Demo transport expense',800,'Synthetic test data',NULL,1,'2026-11-27 15:00:00',NULL,'ACTIVE'),
(33,'OTHER','Demo Vendor 05','Demo other expense',6450,'Synthetic test data',NULL,1,'2026-11-28 15:00:00',NULL,'ACTIVE'),
(34,'UTILITIES','Demo Vendor 06','Demo utilities expense',4300,'Synthetic test data',NULL,1,'2026-11-28 15:00:00',NULL,'ACTIVE'),
(35,'RENT','Demo Vendor 04','Demo rent expense',6600,'Synthetic test data',NULL,1,'2026-11-28 15:00:00',NULL,'ACTIVE'),
(36,'TRANSPORT','Demo Vendor 01','Demo transport expense',900,'Synthetic test data','Duplicate demo entry',1,'2026-11-28 15:00:00','2026-11-28 16:00:00','VOID'),
(37,'RENT','Demo Vendor 03','Demo rent expense',400,'Synthetic test data',NULL,1,'2026-11-29 15:00:00',NULL,'ACTIVE'),
(38,'OFFICE','Demo Vendor 12','Demo office expense',3650,'Synthetic test data',NULL,1,'2026-11-29 15:00:00',NULL,'ACTIVE'),
(39,'MARKETING','Demo Vendor 07','Demo marketing expense',950,'Synthetic test data',NULL,1,'2026-11-29 15:00:00',NULL,'ACTIVE'),
(40,'OTHER','Demo Vendor 07','Demo other expense',6950,'Synthetic test data',NULL,1,'2026-11-29 15:00:00',NULL,'ACTIVE'),
(41,'MARKETING','Demo Vendor 12','Demo marketing expense',850,'Synthetic test data',NULL,1,'2026-11-30 15:00:00',NULL,'ACTIVE'),
(42,'DELIVERY','Demo Vendor 11','Demo delivery expense',300,'Synthetic test data',NULL,1,'2026-11-30 15:00:00',NULL,'ACTIVE'),
(43,'SALARY','Demo Vendor 04','Demo salary expense',5750,'Synthetic test data',NULL,1,'2026-11-30 15:00:00',NULL,'ACTIVE'),
(44,'OFFICE','Demo Vendor 10','Demo office expense',1600,'Synthetic test data',NULL,1,'2026-11-30 15:00:00',NULL,'ACTIVE'),
(45,'MARKETING','Demo Vendor 04','Demo marketing expense',1000,'Synthetic test data',NULL,1,'2026-12-01 15:00:00',NULL,'ACTIVE'),
(46,'OTHER','Demo Vendor 01','Demo other expense',5550,'Synthetic test data',NULL,1,'2026-12-01 15:00:00',NULL,'ACTIVE'),
(47,'OFFICE','Demo Vendor 05','Demo office expense',4050,'Synthetic test data',NULL,1,'2026-12-01 15:00:00',NULL,'ACTIVE'),
(48,'MARKETING','Demo Vendor 03','Demo marketing expense',6900,'Synthetic test data',NULL,1,'2026-12-01 15:00:00',NULL,'ACTIVE'),
(49,'TRANSPORT','Demo Vendor 08','Demo transport expense',1600,'Synthetic test data',NULL,1,'2026-12-02 15:00:00',NULL,'ACTIVE'),
(50,'OFFICE','Demo Vendor 08','Demo office expense',1950,'Synthetic test data',NULL,1,'2026-12-02 15:00:00',NULL,'ACTIVE'),
(51,'OFFICE','Demo Vendor 03','Demo office expense',3400,'Synthetic test data',NULL,1,'2026-12-02 15:00:00',NULL,'ACTIVE'),
(52,'DELIVERY','Demo Vendor 04','Demo delivery expense',4750,'Synthetic test data','Duplicate demo entry',1,'2026-12-02 15:00:00','2026-12-02 16:00:00','VOID'),
(53,'OTHER','Demo Vendor 10','Demo other expense',2900,'Synthetic test data',NULL,1,'2026-12-03 15:00:00',NULL,'ACTIVE'),
(54,'DELIVERY','Demo Vendor 01','Demo delivery expense',5650,'Synthetic test data',NULL,1,'2026-12-03 15:00:00',NULL,'ACTIVE'),
(55,'UTILITIES','Demo Vendor 08','Demo utilities expense',4450,'Synthetic test data',NULL,1,'2026-12-03 15:00:00',NULL,'ACTIVE'),
(56,'MAINTENANCE','Demo Vendor 08','Demo maintenance expense',2600,'Synthetic test data',NULL,1,'2026-12-03 15:00:00',NULL,'ACTIVE');
INSERT INTO `trn_payments` (`id`,`reference`,`reference_Id`,`type`,`payment_method`,`amount`,`card_type`,`card_digits`,`receipt_no`,`note`,`created_at`,`state`) VALUES
(1,'INV',1,'IN','BANK',12000,NULL,NULL,'DEMO-BANK-00001','Synthetic demo transaction','2026-11-20 11:00:00',1),
(2,'INV',2,'IN','BANK',2300,NULL,NULL,'DEMO-BANK-00002','Synthetic demo transaction','2026-11-20 11:00:00',0),
(3,'INV',3,'IN','BANK',1500,NULL,NULL,'DEMO-BANK-00003','Synthetic demo transaction','2026-11-20 11:00:00',1),
(4,'INV',5,'IN','BANK',4400,NULL,NULL,'DEMO-BANK-00004','Synthetic demo transaction','2026-11-20 11:00:00',1),
(5,'INV',5,'IN','BANK',4400,NULL,NULL,'DEMO-BANK-00005','Synthetic demo transaction','2026-11-21 13:00:00',1),
(6,'INV',6,'IN','CASH',4600,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(7,'INV',7,'IN','CASH',3300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(8,'INV',8,'IN','CASH',1200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(9,'INV',10,'IN','BANK',1875,NULL,NULL,'DEMO-BANK-00009','Synthetic demo transaction','2026-11-20 11:00:00',1),
(10,'INV',10,'IN','CASH',1875,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 13:00:00',1),
(11,'INV',12,'IN','CASH',5000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(12,'JOB',1,'IN','BANK',675,NULL,NULL,'DEMO-BANK-00012','Synthetic demo transaction','2026-11-20 09:00:00',1),
(13,'INV',15,'IN','CARD',1012,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(14,'INV',16,'IN','BANK',15300,NULL,NULL,'DEMO-BANK-00014','Synthetic demo transaction','2026-11-20 11:00:00',1),
(15,'JOB',3,'IN','BANK',425,NULL,NULL,'DEMO-BANK-00015','Synthetic demo transaction','2026-11-20 09:00:00',1),
(16,'ORD',1,'IN','BANK',1125,NULL,NULL,'DEMO-BANK-00016','Synthetic demo transaction','2026-11-20 09:00:00',1),
(17,'INV',17,'IN','CARD',1862,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-20 11:00:00',1),
(18,'INV',18,'IN','BANK',3900,NULL,NULL,'DEMO-BANK-00018','Synthetic demo transaction','2026-11-20 11:00:00',1),
(19,'ORD',3,'IN','CASH',600,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 09:00:00',1),
(20,'EXP',1,'OUT','CASH',3750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 15:00:00',1),
(21,'EXP',2,'OUT','BANK',7200,NULL,NULL,'DEMO-BANK-00021','Synthetic demo transaction','2026-11-20 15:00:00',1),
(22,'EXP',3,'OUT','CASH',4350,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-20 15:00:00',1),
(23,'EXP',4,'OUT','CARD',2750,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-20 15:00:00',0),
(24,'INV',19,'IN','CASH',7200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(25,'INV',20,'IN','CASH',2500,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(26,'INV',21,'IN','CARD',3200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(27,'INV',23,'IN','CASH',800,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(28,'INV',23,'IN','BANK',800,NULL,NULL,'DEMO-BANK-00028','Synthetic demo transaction','2026-11-22 13:00:00',1),
(29,'INV',24,'IN','CASH',2400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(30,'INV',25,'IN','CASH',10000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(31,'INV',26,'IN','BANK',1250,NULL,NULL,'DEMO-BANK-00031','Synthetic demo transaction','2026-11-21 11:00:00',1),
(32,'INV',28,'IN','CARD',3050,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(33,'INV',28,'IN','CASH',3050,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 13:00:00',1),
(34,'JOB',5,'IN','CASH',187,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 09:00:00',1),
(35,'INV',32,'IN','CARD',563,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(36,'INV',33,'IN','CASH',2750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(37,'JOB',7,'IN','CASH',2225,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 09:00:00',1),
(38,'ORD',5,'IN','BANK',1075,NULL,NULL,'DEMO-BANK-00038','Synthetic demo transaction','2026-11-21 09:00:00',1),
(39,'INV',34,'IN','BANK',3575,NULL,NULL,'DEMO-BANK-00039','Synthetic demo transaction','2026-11-21 11:00:00',1),
(40,'INV',35,'IN','CARD',9900,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 11:00:00',1),
(41,'ORD',7,'IN','CASH',312,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-21 09:00:00',1),
(42,'EXP',5,'OUT','CARD',2950,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 15:00:00',1),
(43,'EXP',6,'OUT','CARD',3850,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 15:00:00',1),
(44,'EXP',7,'OUT','CARD',6850,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-21 15:00:00',1),
(45,'EXP',8,'OUT','BANK',400,NULL,NULL,'DEMO-BANK-00045','Synthetic demo transaction','2026-11-21 15:00:00',1),
(46,'INV',36,'IN','CASH',2650,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(47,'INV',37,'IN','CASH',3000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(48,'INV',38,'IN','CASH',2300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(49,'INV',40,'IN','BANK',700,NULL,NULL,'DEMO-BANK-00049','Synthetic demo transaction','2026-11-22 11:00:00',1),
(50,'INV',40,'IN','CASH',700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 13:00:00',1),
(51,'INV',41,'IN','CASH',1250,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(52,'INV',42,'IN','CASH',6450,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(53,'INV',43,'IN','CASH',2500,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(54,'INV',45,'IN','CASH',3400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(55,'INV',45,'IN','BANK',3400,NULL,NULL,'DEMO-BANK-00055','Synthetic demo transaction','2026-11-23 13:00:00',1),
(56,'INV',47,'IN','CASH',6400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(57,'JOB',9,'IN','CARD',775,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-22 09:00:00',1),
(58,'INV',50,'IN','CASH',2325,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(59,'INV',51,'IN','CASH',2850,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(60,'JOB',11,'IN','CASH',2225,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 09:00:00',1),
(61,'ORD',9,'IN','CASH',550,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 09:00:00',1),
(62,'INV',52,'IN','CARD',2000,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(63,'INV',53,'IN','CASH',2725,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 11:00:00',1),
(64,'ORD',11,'IN','CASH',750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 09:00:00',1),
(65,'EXP',9,'OUT','BANK',2700,NULL,NULL,'DEMO-BANK-00065','Synthetic demo transaction','2026-11-22 15:00:00',1),
(66,'EXP',10,'OUT','BANK',5900,NULL,NULL,'DEMO-BANK-00066','Synthetic demo transaction','2026-11-22 15:00:00',1),
(67,'EXP',11,'OUT','CARD',550,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-22 15:00:00',1),
(68,'EXP',12,'OUT','CASH',3150,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-22 15:00:00',1),
(69,'INV',54,'IN','CARD',5200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(70,'INV',55,'IN','BANK',1700,NULL,NULL,'DEMO-BANK-00070','Synthetic demo transaction','2026-11-23 11:00:00',1),
(71,'INV',56,'IN','CARD',1250,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(72,'INV',58,'IN','CASH',1450,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(73,'INV',58,'IN','CASH',1450,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 13:00:00',1),
(74,'INV',59,'IN','CASH',1250,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(75,'INV',60,'IN','CARD',16100,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(76,'INV',61,'IN','BANK',1400,NULL,NULL,'DEMO-BANK-00076','Synthetic demo transaction','2026-11-23 11:00:00',1),
(77,'INV',63,'IN','CASH',3700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(78,'INV',63,'IN','BANK',3700,NULL,NULL,'DEMO-BANK-00078','Synthetic demo transaction','2026-11-24 13:00:00',1),
(79,'JOB',13,'IN','BANK',287,NULL,NULL,'DEMO-BANK-00079','Synthetic demo transaction','2026-11-23 09:00:00',1),
(80,'INV',67,'IN','BANK',431,NULL,NULL,'DEMO-BANK-00080','Synthetic demo transaction','2026-11-23 11:00:00',1),
(81,'INV',68,'IN','CARD',8600,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(82,'JOB',15,'IN','CARD',800,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 09:00:00',1),
(83,'ORD',13,'IN','CASH',725,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 09:00:00',1),
(84,'INV',69,'IN','BANK',1262,NULL,NULL,'DEMO-BANK-00084','Synthetic demo transaction','2026-11-23 11:00:00',1),
(85,'INV',70,'IN','CASH',5300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 11:00:00',1),
(86,'ORD',15,'IN','CASH',700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 09:00:00',1),
(87,'EXP',13,'OUT','BANK',2350,NULL,NULL,'DEMO-BANK-00087','Synthetic demo transaction','2026-11-23 15:00:00',1),
(88,'EXP',14,'OUT','CARD',3450,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-23 15:00:00',1),
(89,'EXP',15,'OUT','CASH',3800,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 15:00:00',1),
(90,'EXP',16,'OUT','CASH',2200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-23 15:00:00',1),
(91,'INV',71,'IN','CASH',14350,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(92,'INV',72,'IN','CASH',1700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',0),
(93,'INV',73,'IN','CARD',200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(94,'INV',75,'IN','CASH',2150,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(95,'INV',75,'IN','BANK',2150,NULL,NULL,'DEMO-BANK-00095','Synthetic demo transaction','2026-11-25 13:00:00',1),
(96,'INV',76,'IN','CASH',2300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(97,'INV',77,'IN','CASH',8100,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(98,'INV',78,'IN','CARD',2300,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(99,'INV',80,'IN','BANK',3150,NULL,NULL,'DEMO-BANK-00099','Synthetic demo transaction','2026-11-24 11:00:00',1),
(100,'INV',80,'IN','CARD',3150,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 13:00:00',1),
(101,'INV',82,'IN','CASH',3200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(102,'JOB',17,'IN','CASH',925,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 09:00:00',1),
(103,'INV',85,'IN','BANK',2775,NULL,NULL,'DEMO-BANK-00103','Synthetic demo transaction','2026-11-24 11:00:00',1),
(104,'INV',86,'IN','CASH',5000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(105,'JOB',19,'IN','BANK',425,NULL,NULL,'DEMO-BANK-00105','Synthetic demo transaction','2026-11-24 09:00:00',1),
(106,'ORD',17,'IN','BANK',575,NULL,NULL,'DEMO-BANK-00106','Synthetic demo transaction','2026-11-24 09:00:00',1),
(107,'INV',87,'IN','CARD',2075,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-24 11:00:00',1),
(108,'INV',88,'IN','BANK',6000,NULL,NULL,'DEMO-BANK-00108','Synthetic demo transaction','2026-11-24 11:00:00',1),
(109,'ORD',19,'IN','CASH',800,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-24 09:00:00',1),
(110,'EXP',17,'OUT','CARD',1750,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-24 15:00:00',1),
(111,'EXP',18,'OUT','BANK',4100,NULL,NULL,'DEMO-BANK-00111','Synthetic demo transaction','2026-11-24 15:00:00',1),
(112,'EXP',19,'OUT','BANK',300,NULL,NULL,'DEMO-BANK-00112','Synthetic demo transaction','2026-11-24 15:00:00',1),
(113,'EXP',20,'OUT','CARD',2000,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-24 15:00:00',0),
(114,'INV',89,'IN','CARD',6700,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(115,'INV',90,'IN','CASH',5000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(116,'INV',91,'IN','CARD',1100,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(117,'INV',93,'IN','BANK',575,NULL,NULL,'DEMO-BANK-00117','Synthetic demo transaction','2026-11-25 11:00:00',1),
(118,'INV',93,'IN','CASH',575,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 13:00:00',1),
(119,'INV',94,'IN','CASH',8900,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(120,'INV',95,'IN','CASH',6800,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(121,'INV',96,'IN','BANK',4450,NULL,NULL,'DEMO-BANK-00121','Synthetic demo transaction','2026-11-25 11:00:00',1),
(122,'INV',98,'IN','CARD',3050,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(123,'INV',98,'IN','CASH',3050,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 13:00:00',1),
(124,'JOB',21,'IN','CARD',575,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 09:00:00',1),
(125,'INV',102,'IN','CASH',1725,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(126,'INV',103,'IN','CASH',5100,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(127,'JOB',23,'IN','CARD',625,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-25 09:00:00',1),
(128,'ORD',21,'IN','CASH',275,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 09:00:00',1),
(129,'INV',104,'IN','CASH',1175,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(130,'INV',105,'IN','CASH',5600,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 11:00:00',1),
(131,'ORD',23,'IN','CASH',2100,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 09:00:00',1),
(132,'EXP',21,'OUT','BANK',6050,NULL,NULL,'DEMO-BANK-00132','Synthetic demo transaction','2026-11-25 15:00:00',1),
(133,'EXP',22,'OUT','CASH',3850,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 15:00:00',1),
(134,'EXP',23,'OUT','CASH',2700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 15:00:00',1),
(135,'EXP',24,'OUT','CASH',6300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-25 15:00:00',1),
(136,'INV',106,'IN','CASH',4600,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(137,'INV',107,'IN','BANK',3200,NULL,NULL,'DEMO-BANK-00137','Synthetic demo transaction','2026-11-26 11:00:00',1),
(138,'INV',108,'IN','CARD',1150,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(139,'INV',110,'IN','CARD',1550,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(140,'INV',110,'IN','CASH',1550,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 13:00:00',1),
(141,'INV',111,'IN','CASH',4400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(142,'INV',112,'IN','BANK',12700,NULL,NULL,'DEMO-BANK-00142','Synthetic demo transaction','2026-11-26 11:00:00',1),
(143,'INV',113,'IN','CASH',2300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(144,'INV',115,'IN','CASH',1475,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(145,'INV',115,'IN','CARD',1475,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 13:00:00',1),
(146,'INV',117,'IN','BANK',2200,NULL,NULL,'DEMO-BANK-00146','Synthetic demo transaction','2026-11-26 11:00:00',1),
(147,'JOB',25,'IN','BANK',775,NULL,NULL,'DEMO-BANK-00147','Synthetic demo transaction','2026-11-26 09:00:00',1),
(148,'INV',120,'IN','CASH',1162,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(149,'INV',121,'IN','BANK',6700,NULL,NULL,'DEMO-BANK-00149','Synthetic demo transaction','2026-11-26 11:00:00',1),
(150,'JOB',27,'IN','CARD',1200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 09:00:00',1),
(151,'ORD',25,'IN','CASH',287,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 09:00:00',1),
(152,'INV',122,'IN','CASH',606,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(153,'INV',123,'IN','CASH',8200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 11:00:00',1),
(154,'ORD',27,'IN','CASH',1050,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 09:00:00',1),
(155,'EXP',25,'OUT','CARD',7250,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 15:00:00',1),
(156,'EXP',26,'OUT','CARD',7200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 15:00:00',1),
(157,'EXP',27,'OUT','CASH',1500,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-26 15:00:00',1),
(158,'EXP',28,'OUT','CARD',7150,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-26 15:00:00',1),
(159,'INV',124,'IN','CASH',8700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(160,'INV',125,'IN','CASH',6400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(161,'INV',126,'IN','CASH',1250,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(162,'INV',128,'IN','CARD',350,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(163,'INV',128,'IN','CASH',350,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 13:00:00',1),
(164,'INV',129,'IN','CASH',3000,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(165,'INV',130,'IN','BANK',4800,NULL,NULL,'DEMO-BANK-00165','Synthetic demo transaction','2026-11-27 11:00:00',1),
(166,'INV',131,'IN','CARD',1200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(167,'INV',133,'IN','CASH',1525,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(168,'INV',133,'IN','CARD',1525,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 13:00:00',1),
(169,'JOB',29,'IN','CASH',1575,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 09:00:00',1),
(170,'INV',137,'IN','CASH',4725,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(171,'INV',138,'IN','CASH',9750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(172,'JOB',31,'IN','CASH',625,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 09:00:00',1),
(173,'ORD',29,'IN','CARD',1075,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 09:00:00',1),
(174,'INV',139,'IN','CASH',3575,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(175,'INV',140,'IN','CASH',2100,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 11:00:00',1),
(176,'ORD',31,'IN','CASH',575,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 09:00:00',1),
(177,'EXP',29,'OUT','CARD',1750,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 15:00:00',1),
(178,'EXP',30,'OUT','CARD',6500,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 15:00:00',1),
(179,'EXP',31,'OUT','CASH',3150,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-27 15:00:00',1),
(180,'EXP',32,'OUT','CARD',800,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-27 15:00:00',1),
(181,'INV',141,'IN','CASH',6200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(182,'INV',142,'IN','BANK',850,NULL,NULL,'DEMO-BANK-00182','Synthetic demo transaction','2026-11-28 11:00:00',0),
(183,'INV',143,'IN','CASH',1150,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(184,'INV',145,'IN','CASH',1200,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(185,'INV',145,'IN','BANK',1200,NULL,NULL,'DEMO-BANK-00185','Synthetic demo transaction','2026-11-29 13:00:00',1),
(186,'INV',146,'IN','CARD',400,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(187,'INV',147,'IN','CARD',5900,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(188,'INV',148,'IN','CARD',750,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(189,'INV',150,'IN','CASH',4700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(190,'INV',150,'IN','CASH',4700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 13:00:00',1),
(191,'INV',152,'IN','BANK',4800,NULL,NULL,'DEMO-BANK-00191','Synthetic demo transaction','2026-11-28 11:00:00',1),
(192,'JOB',33,'IN','CASH',350,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 09:00:00',1),
(193,'INV',155,'IN','CARD',1050,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(194,'INV',156,'IN','CASH',1825,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(195,'JOB',35,'IN','CARD',625,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 09:00:00',1),
(196,'ORD',33,'IN','CASH',400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-28 09:00:00',1),
(197,'INV',157,'IN','CARD',1550,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 11:00:00',1),
(198,'INV',158,'IN','BANK',2450,NULL,NULL,'DEMO-BANK-00198','Synthetic demo transaction','2026-11-28 11:00:00',1),
(199,'ORD',35,'IN','BANK',1100,NULL,NULL,'DEMO-BANK-00199','Synthetic demo transaction','2026-11-28 09:00:00',1),
(200,'EXP',33,'OUT','CARD',6450,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 15:00:00',1);
INSERT INTO `trn_payments` (`id`,`reference`,`reference_Id`,`type`,`payment_method`,`amount`,`card_type`,`card_digits`,`receipt_no`,`note`,`created_at`,`state`) VALUES
(201,'EXP',34,'OUT','CARD',4300,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-28 15:00:00',1),
(202,'EXP',35,'OUT','BANK',6600,NULL,NULL,'DEMO-BANK-00202','Synthetic demo transaction','2026-11-28 15:00:00',1),
(203,'EXP',36,'OUT','BANK',900,NULL,NULL,'DEMO-BANK-00203','Synthetic demo transaction','2026-11-28 15:00:00',0),
(204,'INV',159,'IN','BANK',7800,NULL,NULL,'DEMO-BANK-00204','Synthetic demo transaction','2026-11-29 11:00:00',1),
(205,'INV',160,'IN','BANK',2200,NULL,NULL,'DEMO-BANK-00205','Synthetic demo transaction','2026-11-29 11:00:00',1),
(206,'INV',161,'IN','CARD',1200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(207,'INV',163,'IN','CASH',3150,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(208,'INV',163,'IN','BANK',3150,NULL,NULL,'DEMO-BANK-00208','Synthetic demo transaction','2026-11-30 13:00:00',1),
(209,'INV',164,'IN','CASH',1700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(210,'INV',165,'IN','CASH',10400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(211,'INV',166,'IN','BANK',2300,NULL,NULL,'DEMO-BANK-00211','Synthetic demo transaction','2026-11-29 11:00:00',1),
(212,'INV',168,'IN','CASH',1675,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(213,'INV',168,'IN','CARD',1675,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 13:00:00',1),
(214,'JOB',37,'IN','CARD',1575,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 09:00:00',1),
(215,'INV',172,'IN','CARD',2362,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(216,'INV',173,'IN','CARD',5900,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(217,'JOB',39,'IN','CARD',800,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 09:00:00',1),
(218,'ORD',37,'IN','CASH',450,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 09:00:00',1),
(219,'INV',174,'IN','CASH',850,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(220,'INV',175,'IN','CASH',13300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 11:00:00',1),
(221,'ORD',39,'IN','CASH',1050,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 09:00:00',1),
(222,'EXP',37,'OUT','CASH',400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 15:00:00',1),
(223,'EXP',38,'OUT','CASH',3650,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 15:00:00',1),
(224,'EXP',39,'OUT','CASH',950,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-29 15:00:00',1),
(225,'EXP',40,'OUT','CARD',6950,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-29 15:00:00',1),
(226,'INV',176,'IN','CASH',8700,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(227,'INV',177,'IN','CARD',3000,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(228,'INV',178,'IN','CARD',3200,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(229,'INV',180,'IN','CARD',1050,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(230,'INV',180,'IN','CASH',1050,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 13:00:00',1),
(231,'INV',181,'IN','CARD',4400,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(232,'INV',182,'IN','CASH',14300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(233,'INV',183,'IN','BANK',2200,NULL,NULL,'DEMO-BANK-00233','Synthetic demo transaction','2026-11-30 11:00:00',1),
(234,'INV',185,'IN','CARD',3050,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(235,'INV',185,'IN','BANK',3050,NULL,NULL,'DEMO-BANK-00235','Synthetic demo transaction','2026-12-01 13:00:00',1),
(236,'INV',187,'IN','CASH',2400,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(237,'JOB',41,'IN','CASH',1375,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 09:00:00',1),
(238,'INV',190,'IN','CARD',4125,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(239,'INV',191,'IN','CARD',8600,'VISA','1234',NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(240,'JOB',43,'IN','CASH',750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 09:00:00',1),
(241,'ORD',41,'IN','CASH',2075,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 09:00:00',1),
(242,'INV',192,'IN','CASH',6575,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(243,'INV',193,'IN','CASH',7800,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 11:00:00',1),
(244,'ORD',43,'IN','BANK',800,NULL,NULL,'DEMO-BANK-00244','Synthetic demo transaction','2026-11-30 09:00:00',1),
(245,'EXP',41,'OUT','BANK',850,NULL,NULL,'DEMO-BANK-00245','Synthetic demo transaction','2026-11-30 15:00:00',1),
(246,'EXP',42,'OUT','CASH',300,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 15:00:00',1),
(247,'EXP',43,'OUT','CASH',5750,NULL,NULL,NULL,'Synthetic demo transaction','2026-11-30 15:00:00',1),
(248,'EXP',44,'OUT','BANK',1600,NULL,NULL,'DEMO-BANK-00248','Synthetic demo transaction','2026-11-30 15:00:00',1),
(249,'INV',194,'IN','CARD',8700,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(250,'INV',195,'IN','BANK',2200,NULL,NULL,'DEMO-BANK-00250','Synthetic demo transaction','2026-12-01 11:00:00',1),
(251,'INV',196,'IN','CARD',2800,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(252,'INV',198,'IN','CARD',500,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(253,'INV',198,'IN','BANK',500,NULL,NULL,'DEMO-BANK-00253','Synthetic demo transaction','2026-12-02 13:00:00',1),
(254,'INV',199,'IN','CASH',8900,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(255,'INV',200,'IN','CASH',5050,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(256,'INV',201,'IN','CASH',4200,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(257,'INV',203,'IN','BANK',2625,NULL,NULL,'DEMO-BANK-00257','Synthetic demo transaction','2026-12-01 11:00:00',1),
(258,'INV',203,'IN','CARD',2625,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 13:00:00',1),
(259,'JOB',45,'IN','CARD',725,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-01 09:00:00',1),
(260,'INV',207,'IN','BANK',2175,NULL,NULL,'DEMO-BANK-00260','Synthetic demo transaction','2026-12-01 11:00:00',1),
(261,'INV',208,'IN','CASH',3900,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(262,'JOB',47,'IN','BANK',425,NULL,NULL,'DEMO-BANK-00262','Synthetic demo transaction','2026-12-01 09:00:00',1),
(263,'ORD',45,'IN','CARD',1075,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-01 09:00:00',1),
(264,'INV',209,'IN','CASH',3575,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(265,'INV',210,'IN','CASH',2350,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 11:00:00',1),
(266,'ORD',47,'IN','CASH',1150,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 09:00:00',1),
(267,'EXP',45,'OUT','CASH',1000,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 15:00:00',1),
(268,'EXP',46,'OUT','BANK',5550,NULL,NULL,'DEMO-BANK-00268','Synthetic demo transaction','2026-12-01 15:00:00',1),
(269,'EXP',47,'OUT','BANK',4050,NULL,NULL,'DEMO-BANK-00269','Synthetic demo transaction','2026-12-01 15:00:00',1),
(270,'EXP',48,'OUT','CASH',6900,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-01 15:00:00',1),
(271,'INV',211,'IN','CASH',11100,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(272,'INV',212,'IN','CASH',5600,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',0),
(273,'INV',213,'IN','CASH',4450,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(274,'INV',215,'IN','CARD',700,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(275,'INV',215,'IN','CASH',700,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 13:00:00',1),
(276,'INV',216,'IN','CASH',1500,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(277,'INV',217,'IN','CARD',10800,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(278,'INV',218,'IN','BANK',200,NULL,NULL,'DEMO-BANK-00278','Synthetic demo transaction','2026-12-02 11:00:00',1),
(279,'INV',220,'IN','CARD',2650,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(280,'INV',220,'IN','CARD',2650,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 13:00:00',1),
(281,'INV',222,'IN','CARD',5600,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(282,'JOB',49,'IN','CASH',2200,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 09:00:00',1),
(283,'INV',225,'IN','CASH',3300,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(284,'INV',226,'IN','CASH',15300,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(285,'JOB',51,'IN','CASH',2225,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 09:00:00',1),
(286,'ORD',49,'IN','CARD',1175,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 09:00:00',1),
(287,'INV',227,'IN','CASH',1937,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(288,'INV',228,'IN','CASH',8600,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 11:00:00',1),
(289,'ORD',51,'IN','CASH',212,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 09:00:00',1),
(290,'EXP',49,'OUT','CASH',1600,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 15:00:00',1),
(291,'EXP',50,'OUT','CARD',1950,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-02 15:00:00',1),
(292,'EXP',51,'OUT','CASH',3400,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-02 15:00:00',1),
(293,'EXP',52,'OUT','BANK',4750,NULL,NULL,'DEMO-BANK-00293','Synthetic demo transaction','2026-12-02 15:00:00',0),
(294,'INV',229,'IN','BANK',8800,NULL,NULL,'DEMO-BANK-00294','Synthetic demo transaction','2026-12-03 11:00:00',1),
(295,'INV',230,'IN','CASH',850,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 11:00:00',1),
(296,'INV',231,'IN','CARD',750,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 11:00:00',1),
(297,'INV',233,'IN','CASH',8800,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 11:00:00',1),
(298,'INV',234,'IN','CARD',850,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 11:00:00',1),
(299,'INV',235,'IN','BANK',11400,NULL,NULL,'DEMO-BANK-00299','Synthetic demo transaction','2026-12-03 11:00:00',1),
(300,'INV',236,'IN','CASH',1900,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 11:00:00',1),
(301,'INV',238,'IN','BANK',11100,NULL,NULL,'DEMO-BANK-00301','Synthetic demo transaction','2026-12-03 11:00:00',1),
(302,'JOB',53,'IN','CASH',1375,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 09:00:00',1),
(303,'JOB',55,'IN','CASH',1100,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 09:00:00',1),
(304,'ORD',53,'IN','CARD',1075,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 09:00:00',1),
(305,'ORD',55,'IN','CARD',1600,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 09:00:00',1),
(306,'EXP',53,'OUT','CARD',2900,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 15:00:00',1),
(307,'EXP',54,'OUT','CASH',5650,NULL,NULL,NULL,'Synthetic demo transaction','2026-12-03 15:00:00',1),
(308,'EXP',55,'OUT','CARD',4450,'VISA','1234',NULL,'Synthetic demo transaction','2026-12-03 15:00:00',1),
(309,'EXP',56,'OUT','BANK',2600,NULL,NULL,'DEMO-BANK-00309','Synthetic demo transaction','2026-12-03 15:00:00',1);
INSERT INTO `stock` (`id`,`item_id`,`quantity`) VALUES
(1,1,366),
(2,2,425),
(3,3,449.5),
(4,4,450),
(5,5,503),
(6,6,457),
(7,7,173),
(8,8,198),
(9,9,271),
(10,10,55),
(11,11,73),
(12,12,210),
(13,20,203),
(14,21,188),
(15,23,174),
(16,24,204);
INSERT INTO `stock_items_serials` (`id`,`item_id`,`serial`,`stock`,`reference`,`reference_id`,`created_at`,`updated_at`) VALUES
(1,10,'DEMO-10-0001',0,'INV',1,'2026-11-20 08:00:00','2026-11-20 11:00:00'),
(2,10,'DEMO-10-0002',0,'INV',5,'2026-11-20 08:00:00','2026-11-20 11:00:00'),
(3,10,'DEMO-10-0003',0,'JOB',2,'2026-11-20 08:00:00','2026-11-20 10:00:00'),
(4,10,'DEMO-10-0004',0,'JOB',7,'2026-11-20 08:00:00','2026-11-21 10:00:00'),
(5,10,'DEMO-10-0005',0,'JOB',8,'2026-11-20 08:00:00','2026-11-21 10:00:00'),
(6,10,'DEMO-10-0006',0,'ORD',8,'2026-11-20 08:00:00','2026-11-21 10:00:00'),
(7,10,'DEMO-10-0007',0,'JOB',11,'2026-11-20 08:00:00','2026-11-22 10:00:00'),
(8,10,'DEMO-10-0008',0,'INV',94,'2026-11-20 08:00:00','2026-11-25 11:00:00'),
(9,10,'DEMO-10-0009',0,'INV',96,'2026-11-20 08:00:00','2026-11-25 11:00:00'),
(10,10,'DEMO-10-0010',0,'INV',112,'2026-11-20 08:00:00','2026-11-26 11:00:00'),
(11,10,'DEMO-10-0011',0,'INV',132,'2026-11-20 08:00:00','2026-11-27 11:00:00'),
(12,10,'DEMO-10-0012',0,'JOB',30,'2026-11-20 08:00:00','2026-11-27 10:00:00'),
(13,10,'DEMO-10-0013',0,'INV',165,'2026-11-20 08:00:00','2026-11-29 11:00:00'),
(14,10,'DEMO-10-0014',0,'ORD',38,'2026-11-20 08:00:00','2026-11-29 10:00:00'),
(15,10,'DEMO-10-0015',0,'INV',179,'2026-11-20 08:00:00','2026-11-30 11:00:00'),
(16,10,'DEMO-10-0016',0,'INV',199,'2026-11-20 08:00:00','2026-12-01 11:00:00'),
(17,10,'DEMO-10-0017',0,'INV',211,'2026-11-20 08:00:00','2026-12-02 11:00:00'),
(18,10,'DEMO-10-0018',0,'INV',213,'2026-11-20 08:00:00','2026-12-02 11:00:00'),
(19,10,'DEMO-10-0019',0,'JOB',49,'2026-11-20 08:00:00','2026-12-02 10:00:00'),
(20,10,'DEMO-10-0020',0,'JOB',50,'2026-11-20 08:00:00','2026-12-02 10:00:00'),
(21,10,'DEMO-10-0021',0,'JOB',51,'2026-11-20 08:00:00','2026-12-02 10:00:00'),
(22,10,'DEMO-10-0022',0,'JOB',52,'2026-11-20 08:00:00','2026-12-02 10:00:00'),
(23,10,'DEMO-10-0023',0,'INV',232,'2026-11-20 08:00:00','2026-12-03 11:00:00'),
(24,10,'DEMO-10-0024',0,'INV',233,'2026-11-20 08:00:00','2026-12-03 11:00:00'),
(25,10,'DEMO-10-0025',0,'INV',238,'2026-11-20 08:00:00','2026-12-03 11:00:00'),
(81,11,'DEMO-11-0001',0,'INV',22,'2026-11-20 08:00:00','2026-11-21 11:00:00'),
(82,11,'DEMO-11-0002',0,'INV',60,'2026-11-20 08:00:00','2026-11-23 11:00:00'),
(83,11,'DEMO-11-0003',0,'INV',71,'2026-11-20 08:00:00','2026-11-24 11:00:00'),
(84,11,'DEMO-11-0004',0,'INV',74,'2026-11-20 08:00:00','2026-11-24 11:00:00'),
(85,11,'DEMO-11-0005',0,'INV',144,'2026-11-20 08:00:00','2026-11-28 11:00:00'),
(86,11,'DEMO-11-0006',0,'INV',167,'2026-11-20 08:00:00','2026-11-29 11:00:00'),
(87,11,'DEMO-11-0007',0,'INV',182,'2026-11-20 08:00:00','2026-11-30 11:00:00');
INSERT INTO `stock_items_serials` (`id`,`item_id`,`serial`,`stock`,`reference`,`reference_id`,`created_at`) VALUES
(26,10,'DEMO-10-0026',1,'ADJ',1,'2026-11-20 08:00:00'),
(27,10,'DEMO-10-0027',1,'ADJ',1,'2026-11-20 08:00:00'),
(28,10,'DEMO-10-0028',1,'ADJ',1,'2026-11-20 08:00:00'),
(29,10,'DEMO-10-0029',1,'ADJ',1,'2026-11-20 08:00:00'),
(30,10,'DEMO-10-0030',1,'ADJ',1,'2026-11-20 08:00:00'),
(31,10,'DEMO-10-0031',1,'ADJ',1,'2026-11-20 08:00:00'),
(32,10,'DEMO-10-0032',1,'ADJ',1,'2026-11-20 08:00:00'),
(33,10,'DEMO-10-0033',1,'ADJ',1,'2026-11-20 08:00:00'),
(34,10,'DEMO-10-0034',1,'ADJ',1,'2026-11-20 08:00:00'),
(35,10,'DEMO-10-0035',1,'ADJ',1,'2026-11-20 08:00:00'),
(36,10,'DEMO-10-0036',1,'ADJ',1,'2026-11-20 08:00:00'),
(37,10,'DEMO-10-0037',1,'ADJ',1,'2026-11-20 08:00:00'),
(38,10,'DEMO-10-0038',1,'ADJ',1,'2026-11-20 08:00:00'),
(39,10,'DEMO-10-0039',1,'ADJ',1,'2026-11-20 08:00:00'),
(40,10,'DEMO-10-0040',1,'ADJ',1,'2026-11-20 08:00:00'),
(41,10,'DEMO-10-0041',1,'ADJ',1,'2026-11-20 08:00:00'),
(42,10,'DEMO-10-0042',1,'ADJ',1,'2026-11-20 08:00:00'),
(43,10,'DEMO-10-0043',1,'ADJ',1,'2026-11-20 08:00:00'),
(44,10,'DEMO-10-0044',1,'ADJ',1,'2026-11-20 08:00:00'),
(45,10,'DEMO-10-0045',1,'ADJ',1,'2026-11-20 08:00:00'),
(46,10,'DEMO-10-0046',1,'ADJ',1,'2026-11-20 08:00:00'),
(47,10,'DEMO-10-0047',1,'ADJ',1,'2026-11-20 08:00:00'),
(48,10,'DEMO-10-0048',1,'ADJ',1,'2026-11-20 08:00:00'),
(49,10,'DEMO-10-0049',1,'ADJ',1,'2026-11-20 08:00:00'),
(50,10,'DEMO-10-0050',1,'ADJ',1,'2026-11-20 08:00:00'),
(51,10,'DEMO-10-0051',1,'ADJ',1,'2026-11-20 08:00:00'),
(52,10,'DEMO-10-0052',1,'ADJ',1,'2026-11-20 08:00:00'),
(53,10,'DEMO-10-0053',1,'ADJ',1,'2026-11-20 08:00:00'),
(54,10,'DEMO-10-0054',1,'ADJ',1,'2026-11-20 08:00:00'),
(55,10,'DEMO-10-0055',1,'ADJ',1,'2026-11-20 08:00:00'),
(56,10,'DEMO-10-0056',1,'ADJ',1,'2026-11-20 08:00:00'),
(57,10,'DEMO-10-0057',1,'ADJ',1,'2026-11-20 08:00:00'),
(58,10,'DEMO-10-0058',1,'ADJ',1,'2026-11-20 08:00:00'),
(59,10,'DEMO-10-0059',1,'ADJ',1,'2026-11-20 08:00:00'),
(60,10,'DEMO-10-0060',1,'ADJ',1,'2026-11-20 08:00:00'),
(61,10,'DEMO-10-0061',1,'ADJ',1,'2026-11-20 08:00:00'),
(62,10,'DEMO-10-0062',1,'ADJ',1,'2026-11-20 08:00:00'),
(63,10,'DEMO-10-0063',1,'ADJ',1,'2026-11-20 08:00:00'),
(64,10,'DEMO-10-0064',1,'ADJ',1,'2026-11-20 08:00:00'),
(65,10,'DEMO-10-0065',1,'ADJ',1,'2026-11-20 08:00:00'),
(66,10,'DEMO-10-0066',1,'ADJ',1,'2026-11-20 08:00:00'),
(67,10,'DEMO-10-0067',1,'ADJ',1,'2026-11-20 08:00:00'),
(68,10,'DEMO-10-0068',1,'ADJ',1,'2026-11-20 08:00:00'),
(69,10,'DEMO-10-0069',1,'ADJ',1,'2026-11-20 08:00:00'),
(70,10,'DEMO-10-0070',1,'ADJ',1,'2026-11-20 08:00:00'),
(71,10,'DEMO-10-0071',1,'ADJ',1,'2026-11-20 08:00:00'),
(72,10,'DEMO-10-0072',1,'ADJ',1,'2026-11-20 08:00:00'),
(73,10,'DEMO-10-0073',1,'ADJ',1,'2026-11-20 08:00:00'),
(74,10,'DEMO-10-0074',1,'ADJ',1,'2026-11-20 08:00:00'),
(75,10,'DEMO-10-0075',1,'ADJ',1,'2026-11-20 08:00:00'),
(76,10,'DEMO-10-0076',1,'ADJ',1,'2026-11-20 08:00:00'),
(77,10,'DEMO-10-0077',1,'ADJ',1,'2026-11-20 08:00:00'),
(78,10,'DEMO-10-0078',1,'ADJ',1,'2026-11-20 08:00:00'),
(79,10,'DEMO-10-0079',1,'ADJ',1,'2026-11-20 08:00:00'),
(80,10,'DEMO-10-0080',1,'ADJ',1,'2026-11-20 08:00:00'),
(88,11,'DEMO-11-0008',1,'ADJ',1,'2026-11-20 08:00:00'),
(89,11,'DEMO-11-0009',1,'ADJ',1,'2026-11-20 08:00:00'),
(90,11,'DEMO-11-0010',1,'ADJ',1,'2026-11-20 08:00:00'),
(91,11,'DEMO-11-0011',1,'ADJ',1,'2026-11-20 08:00:00'),
(92,11,'DEMO-11-0012',1,'ADJ',1,'2026-11-20 08:00:00'),
(93,11,'DEMO-11-0013',1,'ADJ',1,'2026-11-20 08:00:00'),
(94,11,'DEMO-11-0014',1,'ADJ',1,'2026-11-20 08:00:00'),
(95,11,'DEMO-11-0015',1,'ADJ',1,'2026-11-20 08:00:00'),
(96,11,'DEMO-11-0016',1,'ADJ',1,'2026-11-20 08:00:00'),
(97,11,'DEMO-11-0017',1,'ADJ',1,'2026-11-20 08:00:00'),
(98,11,'DEMO-11-0018',1,'ADJ',1,'2026-11-20 08:00:00'),
(99,11,'DEMO-11-0019',1,'ADJ',1,'2026-11-20 08:00:00'),
(100,11,'DEMO-11-0020',1,'ADJ',1,'2026-11-20 08:00:00'),
(101,11,'DEMO-11-0021',1,'ADJ',1,'2026-11-20 08:00:00'),
(102,11,'DEMO-11-0022',1,'ADJ',1,'2026-11-20 08:00:00'),
(103,11,'DEMO-11-0023',1,'ADJ',1,'2026-11-20 08:00:00'),
(104,11,'DEMO-11-0024',1,'ADJ',1,'2026-11-20 08:00:00'),
(105,11,'DEMO-11-0025',1,'ADJ',1,'2026-11-20 08:00:00'),
(106,11,'DEMO-11-0026',1,'ADJ',1,'2026-11-20 08:00:00'),
(107,11,'DEMO-11-0027',1,'ADJ',1,'2026-11-20 08:00:00'),
(108,11,'DEMO-11-0028',1,'ADJ',1,'2026-11-20 08:00:00'),
(109,11,'DEMO-11-0029',1,'ADJ',1,'2026-11-20 08:00:00'),
(110,11,'DEMO-11-0030',1,'ADJ',1,'2026-11-20 08:00:00'),
(111,11,'DEMO-11-0031',1,'ADJ',1,'2026-11-20 08:00:00'),
(112,11,'DEMO-11-0032',1,'ADJ',1,'2026-11-20 08:00:00'),
(113,11,'DEMO-11-0033',1,'ADJ',1,'2026-11-20 08:00:00'),
(114,11,'DEMO-11-0034',1,'ADJ',1,'2026-11-20 08:00:00'),
(115,11,'DEMO-11-0035',1,'ADJ',1,'2026-11-20 08:00:00'),
(116,11,'DEMO-11-0036',1,'ADJ',1,'2026-11-20 08:00:00'),
(117,11,'DEMO-11-0037',1,'ADJ',1,'2026-11-20 08:00:00'),
(118,11,'DEMO-11-0038',1,'ADJ',1,'2026-11-20 08:00:00'),
(119,11,'DEMO-11-0039',1,'ADJ',1,'2026-11-20 08:00:00'),
(120,11,'DEMO-11-0040',1,'ADJ',1,'2026-11-20 08:00:00'),
(121,11,'DEMO-11-0041',1,'ADJ',1,'2026-11-20 08:00:00'),
(122,11,'DEMO-11-0042',1,'ADJ',1,'2026-11-20 08:00:00'),
(123,11,'DEMO-11-0043',1,'ADJ',1,'2026-11-20 08:00:00'),
(124,11,'DEMO-11-0044',1,'ADJ',1,'2026-11-20 08:00:00'),
(125,11,'DEMO-11-0045',1,'ADJ',1,'2026-11-20 08:00:00'),
(126,11,'DEMO-11-0046',1,'ADJ',1,'2026-11-20 08:00:00'),
(127,11,'DEMO-11-0047',1,'ADJ',1,'2026-11-20 08:00:00'),
(128,11,'DEMO-11-0048',1,'ADJ',1,'2026-11-20 08:00:00'),
(129,11,'DEMO-11-0049',1,'ADJ',1,'2026-11-20 08:00:00'),
(130,11,'DEMO-11-0050',1,'ADJ',1,'2026-11-20 08:00:00'),
(131,11,'DEMO-11-0051',1,'ADJ',1,'2026-11-20 08:00:00'),
(132,11,'DEMO-11-0052',1,'ADJ',1,'2026-11-20 08:00:00'),
(133,11,'DEMO-11-0053',1,'ADJ',1,'2026-11-20 08:00:00'),
(134,11,'DEMO-11-0054',1,'ADJ',1,'2026-11-20 08:00:00'),
(135,11,'DEMO-11-0055',1,'ADJ',1,'2026-11-20 08:00:00'),
(136,11,'DEMO-11-0056',1,'ADJ',1,'2026-11-20 08:00:00'),
(137,11,'DEMO-11-0057',1,'ADJ',1,'2026-11-20 08:00:00'),
(138,11,'DEMO-11-0058',1,'ADJ',1,'2026-11-20 08:00:00'),
(139,11,'DEMO-11-0059',1,'ADJ',1,'2026-11-20 08:00:00'),
(140,11,'DEMO-11-0060',1,'ADJ',1,'2026-11-20 08:00:00'),
(141,11,'DEMO-11-0061',1,'ADJ',1,'2026-11-20 08:00:00'),
(142,11,'DEMO-11-0062',1,'ADJ',1,'2026-11-20 08:00:00'),
(143,11,'DEMO-11-0063',1,'ADJ',1,'2026-11-20 08:00:00'),
(144,11,'DEMO-11-0064',1,'ADJ',1,'2026-11-20 08:00:00'),
(145,11,'DEMO-11-0065',1,'ADJ',1,'2026-11-20 08:00:00'),
(146,11,'DEMO-11-0066',1,'ADJ',1,'2026-11-20 08:00:00'),
(147,11,'DEMO-11-0067',1,'ADJ',1,'2026-11-20 08:00:00'),
(148,11,'DEMO-11-0068',1,'ADJ',1,'2026-11-20 08:00:00'),
(149,11,'DEMO-11-0069',1,'ADJ',1,'2026-11-20 08:00:00'),
(150,11,'DEMO-11-0070',1,'ADJ',1,'2026-11-20 08:00:00'),
(151,11,'DEMO-11-0071',1,'ADJ',1,'2026-11-20 08:00:00'),
(152,11,'DEMO-11-0072',1,'ADJ',1,'2026-11-20 08:00:00'),
(153,11,'DEMO-11-0073',1,'ADJ',1,'2026-11-20 08:00:00'),
(154,11,'DEMO-11-0074',1,'ADJ',1,'2026-11-20 08:00:00'),
(155,11,'DEMO-11-0075',1,'ADJ',1,'2026-11-20 08:00:00'),
(156,11,'DEMO-11-0076',1,'ADJ',1,'2026-11-20 08:00:00'),
(157,11,'DEMO-11-0077',1,'ADJ',1,'2026-11-20 08:00:00'),
(158,11,'DEMO-11-0078',1,'ADJ',1,'2026-11-20 08:00:00'),
(159,11,'DEMO-11-0079',1,'ADJ',1,'2026-11-20 08:00:00'),
(160,11,'DEMO-11-0080',1,'ADJ',1,'2026-11-20 08:00:00');
INSERT INTO `stock_movements` (`id`,`item_id`,`type`,`quantity`,`reference`,`reference_id`,`note`,`created_at`) VALUES
(1,1,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(2,2,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(3,3,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(4,4,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(5,5,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(6,6,'IN',500,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(7,7,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(8,8,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(9,9,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(10,10,'IN',80,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(11,11,'IN',80,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(12,12,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(13,20,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(14,21,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(15,23,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(16,24,'IN',180,'ADJ',1,'Demo stock movement','2026-11-20 08:00:00'),
(17,6,'IN',26,'GRN',1,'Demo stock movement','2026-11-20 08:00:00'),
(18,3,'IN',42,'GRN',1,'Demo stock movement','2026-11-20 08:00:00'),
(19,8,'IN',36,'GRN',1,'Demo stock movement','2026-11-20 08:00:00'),
(20,9,'IN',41,'GRN',1,'Demo stock movement','2026-11-20 08:00:00'),
(21,4,'OUT',2,'ADJ',2,'Demo stock movement','2026-11-20 09:00:00'),
(22,10,'OUT',1,'INV',1,'Demo stock movement','2026-11-20 11:00:00'),
(23,24,'OUT',1,'INV',2,'Demo stock movement','2026-11-20 11:00:00'),
(24,24,'IN',1,'INV',2,'Demo stock movement','2026-11-20 14:00:00'),
(25,24,'OUT',2,'INV',4,'Demo stock movement','2026-11-20 11:00:00'),
(26,20,'OUT',1,'INV',4,'Demo stock movement','2026-11-20 11:00:00'),
(27,10,'OUT',1,'INV',5,'Demo stock movement','2026-11-20 11:00:00'),
(28,24,'OUT',2,'INV',6,'Demo stock movement','2026-11-20 11:00:00'),
(29,8,'OUT',1,'INV',7,'Demo stock movement','2026-11-20 11:00:00'),
(30,21,'OUT',2,'INV',7,'Demo stock movement','2026-11-20 11:00:00'),
(31,23,'OUT',2,'INV',8,'Demo stock movement','2026-11-20 11:00:00'),
(32,21,'OUT',1,'INV',10,'Demo stock movement','2026-11-20 11:00:00'),
(33,9,'OUT',1,'INV',10,'Demo stock movement','2026-11-20 11:00:00'),
(34,1,'OUT',2,'JOB',1,'Demo stock movement','2026-11-20 10:00:00'),
(35,2,'OUT',2,'JOB',1,'Demo stock movement','2026-11-20 10:00:00'),
(36,6,'OUT',1,'JOB',1,'Demo stock movement','2026-11-20 10:00:00'),
(37,3,'OUT',1,'JOB',1,'Demo stock movement','2026-11-20 10:00:00'),
(38,10,'OUT',1,'JOB',2,'Demo stock movement','2026-11-20 10:00:00'),
(39,7,'OUT',2,'JOB',3,'Demo stock movement','2026-11-20 10:00:00'),
(40,1,'OUT',4,'JOB',4,'Demo stock movement','2026-11-20 10:00:00'),
(41,2,'OUT',4,'JOB',4,'Demo stock movement','2026-11-20 10:00:00'),
(42,6,'OUT',2,'JOB',4,'Demo stock movement','2026-11-20 10:00:00'),
(43,3,'OUT',2,'JOB',4,'Demo stock movement','2026-11-20 10:00:00'),
(44,1,'IN',4,'JOB',4,'Demo stock movement','2026-11-20 14:00:00'),
(45,2,'IN',4,'JOB',4,'Demo stock movement','2026-11-20 14:00:00'),
(46,6,'IN',2,'JOB',4,'Demo stock movement','2026-11-20 14:00:00'),
(47,3,'IN',2,'JOB',4,'Demo stock movement','2026-11-20 14:00:00'),
(48,24,'OUT',2,'ORD',1,'Demo stock movement','2026-11-20 10:00:00'),
(49,7,'OUT',2,'ORD',2,'Demo stock movement','2026-11-20 10:00:00'),
(50,8,'OUT',1,'ORD',2,'Demo stock movement','2026-11-20 10:00:00'),
(51,23,'OUT',2,'ORD',3,'Demo stock movement','2026-11-20 10:00:00'),
(52,1,'OUT',2,'ORD',4,'Demo stock movement','2026-11-20 10:00:00'),
(53,2,'OUT',2,'ORD',4,'Demo stock movement','2026-11-20 10:00:00'),
(54,6,'OUT',1,'ORD',4,'Demo stock movement','2026-11-20 10:00:00'),
(55,3,'OUT',1,'ORD',4,'Demo stock movement','2026-11-20 10:00:00'),
(56,8,'OUT',2,'ORD',4,'Demo stock movement','2026-11-20 10:00:00'),
(57,1,'IN',2,'ORD',4,'Demo stock movement','2026-11-20 14:00:00'),
(58,2,'IN',2,'ORD',4,'Demo stock movement','2026-11-20 14:00:00'),
(59,6,'IN',1,'ORD',4,'Demo stock movement','2026-11-20 14:00:00'),
(60,3,'IN',1,'ORD',4,'Demo stock movement','2026-11-20 14:00:00'),
(61,8,'IN',2,'ORD',4,'Demo stock movement','2026-11-20 14:00:00'),
(62,7,'OUT',2,'INV',19,'Demo stock movement','2026-11-21 11:00:00'),
(63,1,'OUT',4,'INV',19,'Demo stock movement','2026-11-21 11:00:00'),
(64,2,'OUT',4,'INV',19,'Demo stock movement','2026-11-21 11:00:00'),
(65,6,'OUT',2,'INV',19,'Demo stock movement','2026-11-21 11:00:00'),
(66,3,'OUT',2,'INV',19,'Demo stock movement','2026-11-21 11:00:00'),
(67,11,'OUT',1,'INV',22,'Demo stock movement','2026-11-21 11:00:00'),
(68,7,'OUT',2,'INV',23,'Demo stock movement','2026-11-21 11:00:00'),
(69,4,'OUT',1,'INV',24,'Demo stock movement','2026-11-21 11:00:00'),
(70,5,'OUT',1,'INV',24,'Demo stock movement','2026-11-21 11:00:00'),
(71,3,'OUT',1,'INV',24,'Demo stock movement','2026-11-21 11:00:00'),
(72,1,'OUT',4,'INV',25,'Demo stock movement','2026-11-21 11:00:00'),
(73,2,'OUT',4,'INV',25,'Demo stock movement','2026-11-21 11:00:00'),
(74,6,'OUT',2,'INV',25,'Demo stock movement','2026-11-21 11:00:00'),
(75,3,'OUT',2,'INV',25,'Demo stock movement','2026-11-21 11:00:00'),
(76,8,'OUT',2,'INV',25,'Demo stock movement','2026-11-21 11:00:00'),
(77,1,'OUT',2,'INV',26,'Demo stock movement','2026-11-21 11:00:00'),
(78,2,'OUT',2,'INV',26,'Demo stock movement','2026-11-21 11:00:00'),
(79,3,'OUT',1.0,'INV',26,'Demo stock movement','2026-11-21 11:00:00'),
(80,1,'OUT',1,'INV',27,'Demo stock movement','2026-11-21 11:00:00'),
(81,2,'OUT',1,'INV',27,'Demo stock movement','2026-11-21 11:00:00'),
(82,3,'OUT',0.5,'INV',27,'Demo stock movement','2026-11-21 11:00:00'),
(83,12,'OUT',1,'INV',28,'Demo stock movement','2026-11-21 11:00:00'),
(84,24,'OUT',2,'INV',28,'Demo stock movement','2026-11-21 11:00:00'),
(85,7,'OUT',1,'JOB',5,'Demo stock movement','2026-11-21 10:00:00'),
(86,7,'OUT',1,'JOB',6,'Demo stock movement','2026-11-21 10:00:00'),
(87,1,'OUT',2,'JOB',6,'Demo stock movement','2026-11-21 10:00:00'),
(88,2,'OUT',1,'JOB',6,'Demo stock movement','2026-11-21 10:00:00'),
(89,3,'OUT',1.5,'JOB',6,'Demo stock movement','2026-11-21 10:00:00'),
(90,6,'OUT',1,'JOB',6,'Demo stock movement','2026-11-21 10:00:00'),
(91,10,'OUT',1,'JOB',7,'Demo stock movement','2026-11-21 10:00:00'),
(92,10,'OUT',1,'JOB',8,'Demo stock movement','2026-11-21 10:00:00'),
(93,4,'OUT',2,'JOB',8,'Demo stock movement','2026-11-21 10:00:00'),
(94,5,'OUT',2,'JOB',8,'Demo stock movement','2026-11-21 10:00:00'),
(95,6,'OUT',1,'JOB',8,'Demo stock movement','2026-11-21 10:00:00'),
(96,8,'OUT',2,'ORD',5,'Demo stock movement','2026-11-21 10:00:00'),
(97,12,'OUT',1,'ORD',6,'Demo stock movement','2026-11-21 10:00:00'),
(98,4,'OUT',4,'ORD',6,'Demo stock movement','2026-11-21 10:00:00'),
(99,5,'OUT',4,'ORD',6,'Demo stock movement','2026-11-21 10:00:00'),
(100,6,'OUT',2,'ORD',6,'Demo stock movement','2026-11-21 10:00:00'),
(101,1,'OUT',1,'ORD',7,'Demo stock movement','2026-11-21 10:00:00'),
(102,2,'OUT',1,'ORD',7,'Demo stock movement','2026-11-21 10:00:00'),
(103,3,'OUT',0.5,'ORD',7,'Demo stock movement','2026-11-21 10:00:00'),
(104,1,'OUT',1,'ORD',8,'Demo stock movement','2026-11-21 10:00:00'),
(105,2,'OUT',1,'ORD',8,'Demo stock movement','2026-11-21 10:00:00'),
(106,3,'OUT',0.5,'ORD',8,'Demo stock movement','2026-11-21 10:00:00'),
(107,10,'OUT',1,'ORD',8,'Demo stock movement','2026-11-21 10:00:00'),
(108,7,'IN',14,'GRN',2,'Demo stock movement','2026-11-22 08:00:00'),
(109,4,'IN',23,'GRN',2,'Demo stock movement','2026-11-22 08:00:00'),
(110,20,'IN',19,'GRN',2,'Demo stock movement','2026-11-22 08:00:00'),
(111,5,'IN',18,'GRN',2,'Demo stock movement','2026-11-22 08:00:00'),
(112,21,'OUT',1,'INV',36,'Demo stock movement','2026-11-22 11:00:00'),
(113,12,'OUT',2,'INV',37,'Demo stock movement','2026-11-22 11:00:00'),
(114,24,'OUT',2,'INV',38,'Demo stock movement','2026-11-22 11:00:00'),
(115,7,'OUT',2,'INV',39,'Demo stock movement','2026-11-22 11:00:00'),
(116,1,'OUT',1,'INV',41,'Demo stock movement','2026-11-22 11:00:00'),
(117,2,'OUT',1,'INV',41,'Demo stock movement','2026-11-22 11:00:00'),
(118,3,'OUT',0.5,'INV',41,'Demo stock movement','2026-11-22 11:00:00'),
(119,1,'OUT',4,'INV',42,'Demo stock movement','2026-11-22 11:00:00'),
(120,2,'OUT',4,'INV',42,'Demo stock movement','2026-11-22 11:00:00'),
(121,6,'OUT',2,'INV',42,'Demo stock movement','2026-11-22 11:00:00'),
(122,3,'OUT',2,'INV',42,'Demo stock movement','2026-11-22 11:00:00'),
(123,7,'OUT',1,'INV',42,'Demo stock movement','2026-11-22 11:00:00'),
(124,1,'OUT',4,'INV',44,'Demo stock movement','2026-11-22 11:00:00'),
(125,2,'OUT',4,'INV',44,'Demo stock movement','2026-11-22 11:00:00'),
(126,6,'OUT',2,'INV',44,'Demo stock movement','2026-11-22 11:00:00'),
(127,3,'OUT',2,'INV',44,'Demo stock movement','2026-11-22 11:00:00'),
(128,8,'OUT',2,'INV',45,'Demo stock movement','2026-11-22 11:00:00'),
(129,23,'OUT',2,'INV',45,'Demo stock movement','2026-11-22 11:00:00'),
(130,10,'OUT',1,'JOB',11,'Demo stock movement','2026-11-22 10:00:00'),
(131,4,'OUT',2,'JOB',12,'Demo stock movement','2026-11-22 10:00:00'),
(132,5,'OUT',2,'JOB',12,'Demo stock movement','2026-11-22 10:00:00'),
(133,6,'OUT',1,'JOB',12,'Demo stock movement','2026-11-22 10:00:00'),
(134,8,'OUT',1,'JOB',12,'Demo stock movement','2026-11-22 10:00:00'),
(135,24,'OUT',1,'ORD',9,'Demo stock movement','2026-11-22 10:00:00'),
(136,1,'OUT',1,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(137,2,'OUT',1,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(138,3,'OUT',0.5,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(139,4,'OUT',2,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(140,5,'OUT',2,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(141,6,'OUT',1,'ORD',10,'Demo stock movement','2026-11-22 10:00:00'),
(142,12,'OUT',2,'ORD',11,'Demo stock movement','2026-11-22 10:00:00'),
(143,4,'OUT',1,'ORD',12,'Demo stock movement','2026-11-22 10:00:00'),
(144,5,'OUT',1,'ORD',12,'Demo stock movement','2026-11-22 10:00:00'),
(145,3,'OUT',1,'ORD',12,'Demo stock movement','2026-11-22 10:00:00'),
(146,7,'OUT',1,'ORD',12,'Demo stock movement','2026-11-22 10:00:00'),
(147,3,'OUT',2,'ADJ',3,'Demo stock movement','2026-11-23 09:00:00'),
(148,24,'OUT',1,'INV',54,'Demo stock movement','2026-11-23 11:00:00'),
(149,7,'OUT',2,'INV',55,'Demo stock movement','2026-11-23 11:00:00'),
(150,1,'OUT',2,'INV',56,'Demo stock movement','2026-11-23 11:00:00'),
(151,2,'OUT',2,'INV',56,'Demo stock movement','2026-11-23 11:00:00'),
(152,3,'OUT',1.0,'INV',56,'Demo stock movement','2026-11-23 11:00:00'),
(153,20,'OUT',2,'INV',57,'Demo stock movement','2026-11-23 11:00:00'),
(154,24,'OUT',2,'INV',57,'Demo stock movement','2026-11-23 11:00:00'),
(155,1,'OUT',1,'INV',59,'Demo stock movement','2026-11-23 11:00:00'),
(156,2,'OUT',1,'INV',59,'Demo stock movement','2026-11-23 11:00:00'),
(157,3,'OUT',0.5,'INV',59,'Demo stock movement','2026-11-23 11:00:00'),
(158,8,'OUT',1,'INV',60,'Demo stock movement','2026-11-23 11:00:00'),
(159,11,'OUT',1,'INV',60,'Demo stock movement','2026-11-23 11:00:00'),
(160,1,'OUT',2,'INV',61,'Demo stock movement','2026-11-23 11:00:00'),
(161,2,'OUT',2,'INV',61,'Demo stock movement','2026-11-23 11:00:00'),
(162,6,'OUT',1,'INV',61,'Demo stock movement','2026-11-23 11:00:00'),
(163,3,'OUT',1,'INV',61,'Demo stock movement','2026-11-23 11:00:00'),
(164,1,'OUT',1,'INV',62,'Demo stock movement','2026-11-23 11:00:00'),
(165,2,'OUT',1,'INV',62,'Demo stock movement','2026-11-23 11:00:00'),
(166,3,'OUT',0.5,'INV',62,'Demo stock movement','2026-11-23 11:00:00'),
(167,8,'OUT',2,'INV',63,'Demo stock movement','2026-11-23 11:00:00'),
(168,12,'OUT',2,'INV',63,'Demo stock movement','2026-11-23 11:00:00'),
(169,1,'OUT',1,'JOB',13,'Demo stock movement','2026-11-23 10:00:00'),
(170,2,'OUT',1,'JOB',13,'Demo stock movement','2026-11-23 10:00:00'),
(171,3,'OUT',0.5,'JOB',13,'Demo stock movement','2026-11-23 10:00:00'),
(172,1,'OUT',4,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(173,2,'OUT',2,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(174,3,'OUT',3.0,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(175,6,'OUT',2,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(176,4,'OUT',2,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(177,5,'OUT',2,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(178,3,'OUT',2,'JOB',14,'Demo stock movement','2026-11-23 10:00:00'),
(179,4,'OUT',4,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(180,5,'OUT',4,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(181,6,'OUT',2,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(182,4,'OUT',2,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(183,5,'OUT',2,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(184,3,'OUT',2,'JOB',16,'Demo stock movement','2026-11-23 10:00:00'),
(185,12,'OUT',2,'ORD',13,'Demo stock movement','2026-11-23 10:00:00'),
(186,12,'OUT',1,'ORD',14,'Demo stock movement','2026-11-23 10:00:00'),
(187,1,'OUT',4,'ORD',14,'Demo stock movement','2026-11-23 10:00:00'),
(188,2,'OUT',2,'ORD',14,'Demo stock movement','2026-11-23 10:00:00'),
(189,3,'OUT',3.0,'ORD',14,'Demo stock movement','2026-11-23 10:00:00'),
(190,6,'OUT',2,'ORD',14,'Demo stock movement','2026-11-23 10:00:00'),
(191,1,'OUT',2,'ORD',15,'Demo stock movement','2026-11-23 10:00:00'),
(192,2,'OUT',2,'ORD',15,'Demo stock movement','2026-11-23 10:00:00'),
(193,6,'OUT',1,'ORD',15,'Demo stock movement','2026-11-23 10:00:00'),
(194,3,'OUT',1,'ORD',15,'Demo stock movement','2026-11-23 10:00:00'),
(195,23,'OUT',1,'ORD',16,'Demo stock movement','2026-11-23 10:00:00'),
(196,8,'OUT',2,'ORD',16,'Demo stock movement','2026-11-23 10:00:00'),
(197,4,'IN',12,'GRN',3,'Demo stock movement','2026-11-24 08:00:00'),
(198,5,'IN',27,'GRN',3,'Demo stock movement','2026-11-24 08:00:00'),
(199,12,'IN',12,'GRN',3,'Demo stock movement','2026-11-24 08:00:00'),
(200,1,'IN',14,'GRN',3,'Demo stock movement','2026-11-24 08:00:00');
INSERT INTO `stock_movements` (`id`,`item_id`,`type`,`quantity`,`reference`,`reference_id`,`note`,`created_at`) VALUES
(201,21,'OUT',1,'INV',71,'Demo stock movement','2026-11-24 11:00:00'),
(202,11,'OUT',1,'INV',71,'Demo stock movement','2026-11-24 11:00:00'),
(203,7,'OUT',2,'INV',72,'Demo stock movement','2026-11-24 11:00:00'),
(204,7,'IN',2,'INV',72,'Demo stock movement','2026-11-24 14:00:00'),
(205,20,'OUT',1,'INV',73,'Demo stock movement','2026-11-24 11:00:00'),
(206,20,'OUT',2,'INV',74,'Demo stock movement','2026-11-24 11:00:00'),
(207,11,'OUT',1,'INV',74,'Demo stock movement','2026-11-24 11:00:00'),
(208,8,'OUT',2,'INV',75,'Demo stock movement','2026-11-24 11:00:00'),
(209,24,'OUT',1,'INV',76,'Demo stock movement','2026-11-24 11:00:00'),
(210,1,'OUT',4,'INV',77,'Demo stock movement','2026-11-24 11:00:00'),
(211,2,'OUT',4,'INV',77,'Demo stock movement','2026-11-24 11:00:00'),
(212,6,'OUT',2,'INV',77,'Demo stock movement','2026-11-24 11:00:00'),
(213,3,'OUT',2,'INV',77,'Demo stock movement','2026-11-24 11:00:00'),
(214,24,'OUT',2,'INV',78,'Demo stock movement','2026-11-24 11:00:00'),
(215,1,'OUT',2,'INV',80,'Demo stock movement','2026-11-24 11:00:00'),
(216,2,'OUT',1,'INV',80,'Demo stock movement','2026-11-24 11:00:00'),
(217,3,'OUT',1.5,'INV',80,'Demo stock movement','2026-11-24 11:00:00'),
(218,6,'OUT',1,'INV',80,'Demo stock movement','2026-11-24 11:00:00'),
(219,8,'OUT',2,'INV',80,'Demo stock movement','2026-11-24 11:00:00'),
(220,1,'OUT',4,'JOB',17,'Demo stock movement','2026-11-24 10:00:00'),
(221,2,'OUT',2,'JOB',17,'Demo stock movement','2026-11-24 10:00:00'),
(222,3,'OUT',3.0,'JOB',17,'Demo stock movement','2026-11-24 10:00:00'),
(223,6,'OUT',2,'JOB',17,'Demo stock movement','2026-11-24 10:00:00'),
(224,1,'OUT',2,'JOB',18,'Demo stock movement','2026-11-24 10:00:00'),
(225,2,'OUT',2,'JOB',18,'Demo stock movement','2026-11-24 10:00:00'),
(226,3,'OUT',1.0,'JOB',18,'Demo stock movement','2026-11-24 10:00:00'),
(227,7,'OUT',2,'JOB',19,'Demo stock movement','2026-11-24 10:00:00'),
(228,8,'OUT',1,'JOB',20,'Demo stock movement','2026-11-24 10:00:00'),
(229,1,'OUT',2,'JOB',20,'Demo stock movement','2026-11-24 10:00:00'),
(230,2,'OUT',2,'JOB',20,'Demo stock movement','2026-11-24 10:00:00'),
(231,6,'OUT',1,'JOB',20,'Demo stock movement','2026-11-24 10:00:00'),
(232,3,'OUT',1,'JOB',20,'Demo stock movement','2026-11-24 10:00:00'),
(233,4,'OUT',1,'ORD',17,'Demo stock movement','2026-11-24 10:00:00'),
(234,5,'OUT',1,'ORD',17,'Demo stock movement','2026-11-24 10:00:00'),
(235,3,'OUT',1,'ORD',17,'Demo stock movement','2026-11-24 10:00:00'),
(236,23,'OUT',1,'ORD',18,'Demo stock movement','2026-11-24 10:00:00'),
(237,4,'OUT',2,'ORD',18,'Demo stock movement','2026-11-24 10:00:00'),
(238,5,'OUT',2,'ORD',18,'Demo stock movement','2026-11-24 10:00:00'),
(239,3,'OUT',2,'ORD',18,'Demo stock movement','2026-11-24 10:00:00'),
(240,9,'OUT',1,'ORD',19,'Demo stock movement','2026-11-24 10:00:00'),
(241,24,'OUT',2,'ORD',20,'Demo stock movement','2026-11-24 10:00:00'),
(242,1,'OUT',2,'ORD',20,'Demo stock movement','2026-11-24 10:00:00'),
(243,2,'OUT',2,'ORD',20,'Demo stock movement','2026-11-24 10:00:00'),
(244,3,'OUT',1.0,'ORD',20,'Demo stock movement','2026-11-24 10:00:00'),
(245,1,'OUT',4,'INV',89,'Demo stock movement','2026-11-25 11:00:00'),
(246,2,'OUT',4,'INV',89,'Demo stock movement','2026-11-25 11:00:00'),
(247,6,'OUT',2,'INV',89,'Demo stock movement','2026-11-25 11:00:00'),
(248,3,'OUT',2,'INV',89,'Demo stock movement','2026-11-25 11:00:00'),
(249,23,'OUT',1,'INV',89,'Demo stock movement','2026-11-25 11:00:00'),
(250,8,'OUT',1,'INV',91,'Demo stock movement','2026-11-25 11:00:00'),
(251,4,'OUT',2,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(252,5,'OUT',2,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(253,3,'OUT',2,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(254,1,'OUT',4,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(255,2,'OUT',2,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(256,3,'OUT',3.0,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(257,6,'OUT',2,'INV',92,'Demo stock movement','2026-11-25 11:00:00'),
(258,1,'OUT',1,'INV',93,'Demo stock movement','2026-11-25 11:00:00'),
(259,2,'OUT',1,'INV',93,'Demo stock movement','2026-11-25 11:00:00'),
(260,3,'OUT',0.5,'INV',93,'Demo stock movement','2026-11-25 11:00:00'),
(261,10,'OUT',1,'INV',94,'Demo stock movement','2026-11-25 11:00:00'),
(262,9,'OUT',2,'INV',95,'Demo stock movement','2026-11-25 11:00:00'),
(263,20,'OUT',1,'INV',95,'Demo stock movement','2026-11-25 11:00:00'),
(264,10,'OUT',1,'INV',96,'Demo stock movement','2026-11-25 11:00:00'),
(265,23,'OUT',2,'INV',97,'Demo stock movement','2026-11-25 11:00:00'),
(266,24,'OUT',1,'INV',98,'Demo stock movement','2026-11-25 11:00:00'),
(267,1,'OUT',4,'INV',98,'Demo stock movement','2026-11-25 11:00:00'),
(268,2,'OUT',2,'INV',98,'Demo stock movement','2026-11-25 11:00:00'),
(269,3,'OUT',3.0,'INV',98,'Demo stock movement','2026-11-25 11:00:00'),
(270,6,'OUT',2,'INV',98,'Demo stock movement','2026-11-25 11:00:00'),
(271,4,'OUT',1,'JOB',21,'Demo stock movement','2026-11-25 10:00:00'),
(272,5,'OUT',1,'JOB',21,'Demo stock movement','2026-11-25 10:00:00'),
(273,3,'OUT',1,'JOB',21,'Demo stock movement','2026-11-25 10:00:00'),
(274,1,'OUT',4,'JOB',22,'Demo stock movement','2026-11-25 10:00:00'),
(275,2,'OUT',2,'JOB',22,'Demo stock movement','2026-11-25 10:00:00'),
(276,3,'OUT',3.0,'JOB',22,'Demo stock movement','2026-11-25 10:00:00'),
(277,6,'OUT',2,'JOB',22,'Demo stock movement','2026-11-25 10:00:00'),
(278,8,'OUT',1,'JOB',24,'Demo stock movement','2026-11-25 10:00:00'),
(279,8,'IN',1,'JOB',24,'Demo stock movement','2026-11-25 14:00:00'),
(280,23,'OUT',1,'ORD',21,'Demo stock movement','2026-11-25 10:00:00'),
(281,9,'OUT',2,'ORD',22,'Demo stock movement','2026-11-25 10:00:00'),
(282,4,'OUT',2,'ORD',22,'Demo stock movement','2026-11-25 10:00:00'),
(283,5,'OUT',2,'ORD',22,'Demo stock movement','2026-11-25 10:00:00'),
(284,3,'OUT',2,'ORD',22,'Demo stock movement','2026-11-25 10:00:00'),
(285,4,'OUT',4,'ORD',23,'Demo stock movement','2026-11-25 10:00:00'),
(286,5,'OUT',4,'ORD',23,'Demo stock movement','2026-11-25 10:00:00'),
(287,6,'OUT',2,'ORD',23,'Demo stock movement','2026-11-25 10:00:00'),
(288,4,'OUT',2,'ORD',24,'Demo stock movement','2026-11-25 10:00:00'),
(289,5,'OUT',2,'ORD',24,'Demo stock movement','2026-11-25 10:00:00'),
(290,6,'OUT',1,'ORD',24,'Demo stock movement','2026-11-25 10:00:00'),
(291,24,'OUT',1,'ORD',24,'Demo stock movement','2026-11-25 10:00:00'),
(292,4,'IN',2,'ORD',24,'Demo stock movement','2026-11-25 14:00:00'),
(293,5,'IN',2,'ORD',24,'Demo stock movement','2026-11-25 14:00:00'),
(294,6,'IN',1,'ORD',24,'Demo stock movement','2026-11-25 14:00:00'),
(295,24,'IN',1,'ORD',24,'Demo stock movement','2026-11-25 14:00:00'),
(296,5,'IN',41,'GRN',4,'Demo stock movement','2026-11-26 08:00:00'),
(297,9,'IN',44,'GRN',4,'Demo stock movement','2026-11-26 08:00:00'),
(298,3,'IN',42,'GRN',4,'Demo stock movement','2026-11-26 08:00:00'),
(299,2,'IN',31,'GRN',4,'Demo stock movement','2026-11-26 08:00:00'),
(300,8,'OUT',2,'ADJ',4,'Demo stock movement','2026-11-26 09:00:00'),
(301,12,'OUT',2,'INV',106,'Demo stock movement','2026-11-26 11:00:00'),
(302,7,'OUT',2,'INV',106,'Demo stock movement','2026-11-26 11:00:00'),
(303,9,'OUT',1,'INV',107,'Demo stock movement','2026-11-26 11:00:00'),
(304,24,'OUT',1,'INV',108,'Demo stock movement','2026-11-26 11:00:00'),
(305,20,'OUT',2,'INV',109,'Demo stock movement','2026-11-26 11:00:00'),
(306,1,'OUT',4,'INV',112,'Demo stock movement','2026-11-26 11:00:00'),
(307,2,'OUT',2,'INV',112,'Demo stock movement','2026-11-26 11:00:00'),
(308,3,'OUT',3.0,'INV',112,'Demo stock movement','2026-11-26 11:00:00'),
(309,6,'OUT',2,'INV',112,'Demo stock movement','2026-11-26 11:00:00'),
(310,10,'OUT',1,'INV',112,'Demo stock movement','2026-11-26 11:00:00'),
(311,24,'OUT',2,'INV',113,'Demo stock movement','2026-11-26 11:00:00'),
(312,7,'OUT',2,'INV',114,'Demo stock movement','2026-11-26 11:00:00'),
(313,7,'OUT',2,'INV',115,'Demo stock movement','2026-11-26 11:00:00'),
(314,1,'OUT',1,'INV',115,'Demo stock movement','2026-11-26 11:00:00'),
(315,2,'OUT',1,'INV',115,'Demo stock movement','2026-11-26 11:00:00'),
(316,3,'OUT',0.5,'INV',115,'Demo stock movement','2026-11-26 11:00:00'),
(317,4,'OUT',2,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(318,5,'OUT',2,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(319,6,'OUT',1,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(320,1,'OUT',2,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(321,2,'OUT',2,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(322,3,'OUT',1.0,'JOB',26,'Demo stock movement','2026-11-26 10:00:00'),
(323,4,'OUT',2,'JOB',27,'Demo stock movement','2026-11-26 10:00:00'),
(324,5,'OUT',2,'JOB',27,'Demo stock movement','2026-11-26 10:00:00'),
(325,3,'OUT',2,'JOB',27,'Demo stock movement','2026-11-26 10:00:00'),
(326,1,'OUT',2,'JOB',28,'Demo stock movement','2026-11-26 10:00:00'),
(327,2,'OUT',1,'JOB',28,'Demo stock movement','2026-11-26 10:00:00'),
(328,3,'OUT',1.5,'JOB',28,'Demo stock movement','2026-11-26 10:00:00'),
(329,6,'OUT',1,'JOB',28,'Demo stock movement','2026-11-26 10:00:00'),
(330,1,'OUT',1,'ORD',25,'Demo stock movement','2026-11-26 10:00:00'),
(331,2,'OUT',1,'ORD',25,'Demo stock movement','2026-11-26 10:00:00'),
(332,3,'OUT',0.5,'ORD',25,'Demo stock movement','2026-11-26 10:00:00'),
(333,1,'OUT',4,'ORD',26,'Demo stock movement','2026-11-26 10:00:00'),
(334,2,'OUT',2,'ORD',26,'Demo stock movement','2026-11-26 10:00:00'),
(335,3,'OUT',3.0,'ORD',26,'Demo stock movement','2026-11-26 10:00:00'),
(336,6,'OUT',2,'ORD',26,'Demo stock movement','2026-11-26 10:00:00'),
(337,8,'OUT',2,'ORD',26,'Demo stock movement','2026-11-26 10:00:00'),
(338,4,'OUT',2,'ORD',27,'Demo stock movement','2026-11-26 10:00:00'),
(339,5,'OUT',2,'ORD',27,'Demo stock movement','2026-11-26 10:00:00'),
(340,6,'OUT',1,'ORD',27,'Demo stock movement','2026-11-26 10:00:00'),
(341,4,'OUT',1,'ORD',28,'Demo stock movement','2026-11-26 10:00:00'),
(342,5,'OUT',1,'ORD',28,'Demo stock movement','2026-11-26 10:00:00'),
(343,3,'OUT',1,'ORD',28,'Demo stock movement','2026-11-26 10:00:00'),
(344,7,'OUT',1,'ORD',28,'Demo stock movement','2026-11-26 10:00:00'),
(345,4,'OUT',1,'INV',124,'Demo stock movement','2026-11-27 11:00:00'),
(346,5,'OUT',1,'INV',124,'Demo stock movement','2026-11-27 11:00:00'),
(347,3,'OUT',1,'INV',124,'Demo stock movement','2026-11-27 11:00:00'),
(348,1,'OUT',2,'INV',126,'Demo stock movement','2026-11-27 11:00:00'),
(349,2,'OUT',2,'INV',126,'Demo stock movement','2026-11-27 11:00:00'),
(350,3,'OUT',1.0,'INV',126,'Demo stock movement','2026-11-27 11:00:00'),
(351,20,'OUT',2,'INV',127,'Demo stock movement','2026-11-27 11:00:00'),
(352,1,'OUT',2,'INV',127,'Demo stock movement','2026-11-27 11:00:00'),
(353,2,'OUT',2,'INV',127,'Demo stock movement','2026-11-27 11:00:00'),
(354,6,'OUT',1,'INV',127,'Demo stock movement','2026-11-27 11:00:00'),
(355,3,'OUT',1,'INV',127,'Demo stock movement','2026-11-27 11:00:00'),
(356,20,'OUT',2,'INV',128,'Demo stock movement','2026-11-27 11:00:00'),
(357,20,'OUT',1,'INV',130,'Demo stock movement','2026-11-27 11:00:00'),
(358,23,'OUT',2,'INV',131,'Demo stock movement','2026-11-27 11:00:00'),
(359,10,'OUT',1,'INV',132,'Demo stock movement','2026-11-27 11:00:00'),
(360,21,'OUT',1,'INV',133,'Demo stock movement','2026-11-27 11:00:00'),
(361,1,'OUT',2,'INV',133,'Demo stock movement','2026-11-27 11:00:00'),
(362,2,'OUT',2,'INV',133,'Demo stock movement','2026-11-27 11:00:00'),
(363,3,'OUT',1.0,'INV',133,'Demo stock movement','2026-11-27 11:00:00'),
(364,7,'OUT',1,'JOB',30,'Demo stock movement','2026-11-27 10:00:00'),
(365,10,'OUT',1,'JOB',30,'Demo stock movement','2026-11-27 10:00:00'),
(366,1,'OUT',2,'JOB',31,'Demo stock movement','2026-11-27 10:00:00'),
(367,2,'OUT',2,'JOB',31,'Demo stock movement','2026-11-27 10:00:00'),
(368,3,'OUT',1.0,'JOB',31,'Demo stock movement','2026-11-27 10:00:00'),
(369,8,'OUT',1,'JOB',32,'Demo stock movement','2026-11-27 10:00:00'),
(370,1,'OUT',2,'JOB',32,'Demo stock movement','2026-11-27 10:00:00'),
(371,2,'OUT',1,'JOB',32,'Demo stock movement','2026-11-27 10:00:00'),
(372,3,'OUT',1.5,'JOB',32,'Demo stock movement','2026-11-27 10:00:00'),
(373,6,'OUT',1,'JOB',32,'Demo stock movement','2026-11-27 10:00:00'),
(374,8,'OUT',2,'ORD',29,'Demo stock movement','2026-11-27 10:00:00'),
(375,7,'OUT',1,'ORD',30,'Demo stock movement','2026-11-27 10:00:00'),
(376,1,'OUT',1,'ORD',30,'Demo stock movement','2026-11-27 10:00:00'),
(377,2,'OUT',1,'ORD',30,'Demo stock movement','2026-11-27 10:00:00'),
(378,3,'OUT',0.5,'ORD',30,'Demo stock movement','2026-11-27 10:00:00'),
(379,24,'OUT',1,'ORD',31,'Demo stock movement','2026-11-27 10:00:00'),
(380,8,'OUT',2,'ORD',32,'Demo stock movement','2026-11-27 10:00:00'),
(381,1,'OUT',2,'ORD',32,'Demo stock movement','2026-11-27 10:00:00'),
(382,2,'OUT',2,'ORD',32,'Demo stock movement','2026-11-27 10:00:00'),
(383,3,'OUT',1.0,'ORD',32,'Demo stock movement','2026-11-27 10:00:00'),
(384,8,'IN',44,'GRN',5,'Demo stock movement','2026-11-28 08:00:00'),
(385,9,'IN',28,'GRN',5,'Demo stock movement','2026-11-28 08:00:00'),
(386,7,'IN',27,'GRN',5,'Demo stock movement','2026-11-28 08:00:00'),
(387,23,'IN',16,'GRN',5,'Demo stock movement','2026-11-28 08:00:00'),
(388,1,'OUT',2,'INV',141,'Demo stock movement','2026-11-28 11:00:00'),
(389,2,'OUT',1,'INV',141,'Demo stock movement','2026-11-28 11:00:00'),
(390,3,'OUT',1.5,'INV',141,'Demo stock movement','2026-11-28 11:00:00'),
(391,6,'OUT',1,'INV',141,'Demo stock movement','2026-11-28 11:00:00'),
(392,7,'OUT',1,'INV',142,'Demo stock movement','2026-11-28 11:00:00'),
(393,7,'IN',1,'INV',142,'Demo stock movement','2026-11-28 14:00:00'),
(394,24,'OUT',1,'INV',143,'Demo stock movement','2026-11-28 11:00:00'),
(395,11,'OUT',1,'INV',144,'Demo stock movement','2026-11-28 11:00:00'),
(396,4,'OUT',2,'INV',144,'Demo stock movement','2026-11-28 11:00:00'),
(397,5,'OUT',2,'INV',144,'Demo stock movement','2026-11-28 11:00:00'),
(398,6,'OUT',1,'INV',144,'Demo stock movement','2026-11-28 11:00:00'),
(399,20,'OUT',1,'INV',146,'Demo stock movement','2026-11-28 11:00:00'),
(400,12,'OUT',1,'INV',147,'Demo stock movement','2026-11-28 11:00:00');
INSERT INTO `stock_movements` (`id`,`item_id`,`type`,`quantity`,`reference`,`reference_id`,`note`,`created_at`) VALUES
(401,8,'OUT',2,'INV',147,'Demo stock movement','2026-11-28 11:00:00'),
(402,20,'OUT',1,'INV',149,'Demo stock movement','2026-11-28 11:00:00'),
(403,8,'OUT',2,'INV',150,'Demo stock movement','2026-11-28 11:00:00'),
(404,4,'OUT',2,'INV',152,'Demo stock movement','2026-11-28 11:00:00'),
(405,5,'OUT',2,'INV',152,'Demo stock movement','2026-11-28 11:00:00'),
(406,3,'OUT',2,'INV',152,'Demo stock movement','2026-11-28 11:00:00'),
(407,4,'OUT',1,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(408,5,'OUT',1,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(409,3,'OUT',1,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(410,1,'OUT',1,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(411,2,'OUT',1,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(412,3,'OUT',0.5,'JOB',34,'Demo stock movement','2026-11-28 10:00:00'),
(413,1,'OUT',2,'JOB',36,'Demo stock movement','2026-11-28 10:00:00'),
(414,2,'OUT',2,'JOB',36,'Demo stock movement','2026-11-28 10:00:00'),
(415,3,'OUT',1.0,'JOB',36,'Demo stock movement','2026-11-28 10:00:00'),
(416,7,'OUT',2,'ORD',33,'Demo stock movement','2026-11-28 10:00:00'),
(417,9,'OUT',1,'ORD',34,'Demo stock movement','2026-11-28 10:00:00'),
(418,7,'OUT',2,'ORD',34,'Demo stock movement','2026-11-28 10:00:00'),
(419,8,'OUT',2,'ORD',35,'Demo stock movement','2026-11-28 10:00:00'),
(420,9,'OUT',2,'ORD',36,'Demo stock movement','2026-11-28 10:00:00'),
(421,23,'OUT',2,'ORD',36,'Demo stock movement','2026-11-28 10:00:00'),
(422,6,'OUT',2,'ADJ',5,'Demo stock movement','2026-11-29 09:00:00'),
(423,24,'OUT',1,'INV',159,'Demo stock movement','2026-11-29 11:00:00'),
(424,1,'OUT',4,'INV',159,'Demo stock movement','2026-11-29 11:00:00'),
(425,2,'OUT',4,'INV',159,'Demo stock movement','2026-11-29 11:00:00'),
(426,6,'OUT',2,'INV',159,'Demo stock movement','2026-11-29 11:00:00'),
(427,3,'OUT',2,'INV',159,'Demo stock movement','2026-11-29 11:00:00'),
(428,23,'OUT',2,'INV',161,'Demo stock movement','2026-11-29 11:00:00'),
(429,8,'OUT',2,'INV',162,'Demo stock movement','2026-11-29 11:00:00'),
(430,7,'OUT',2,'INV',164,'Demo stock movement','2026-11-29 11:00:00'),
(431,10,'OUT',1,'INV',165,'Demo stock movement','2026-11-29 11:00:00'),
(432,24,'OUT',2,'INV',166,'Demo stock movement','2026-11-29 11:00:00'),
(433,11,'OUT',1,'INV',167,'Demo stock movement','2026-11-29 11:00:00'),
(434,7,'OUT',1,'INV',168,'Demo stock movement','2026-11-29 11:00:00'),
(435,1,'OUT',2,'INV',168,'Demo stock movement','2026-11-29 11:00:00'),
(436,2,'OUT',2,'INV',168,'Demo stock movement','2026-11-29 11:00:00'),
(437,3,'OUT',1.0,'INV',168,'Demo stock movement','2026-11-29 11:00:00'),
(438,7,'OUT',2,'JOB',38,'Demo stock movement','2026-11-29 10:00:00'),
(439,4,'OUT',2,'JOB',38,'Demo stock movement','2026-11-29 10:00:00'),
(440,5,'OUT',2,'JOB',38,'Demo stock movement','2026-11-29 10:00:00'),
(441,6,'OUT',1,'JOB',38,'Demo stock movement','2026-11-29 10:00:00'),
(442,8,'OUT',2,'JOB',40,'Demo stock movement','2026-11-29 10:00:00'),
(443,1,'OUT',2,'ORD',37,'Demo stock movement','2026-11-29 10:00:00'),
(444,2,'OUT',1,'ORD',37,'Demo stock movement','2026-11-29 10:00:00'),
(445,3,'OUT',1.5,'ORD',37,'Demo stock movement','2026-11-29 10:00:00'),
(446,6,'OUT',1,'ORD',37,'Demo stock movement','2026-11-29 10:00:00'),
(447,8,'OUT',2,'ORD',38,'Demo stock movement','2026-11-29 10:00:00'),
(448,10,'OUT',1,'ORD',38,'Demo stock movement','2026-11-29 10:00:00'),
(449,4,'OUT',2,'ORD',39,'Demo stock movement','2026-11-29 10:00:00'),
(450,5,'OUT',2,'ORD',39,'Demo stock movement','2026-11-29 10:00:00'),
(451,6,'OUT',1,'ORD',39,'Demo stock movement','2026-11-29 10:00:00'),
(452,4,'OUT',2,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(453,5,'OUT',2,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(454,3,'OUT',2,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(455,1,'OUT',2,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(456,2,'OUT',2,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(457,6,'OUT',1,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(458,3,'OUT',1,'ORD',40,'Demo stock movement','2026-11-29 10:00:00'),
(459,6,'IN',21,'GRN',6,'Demo stock movement','2026-11-30 08:00:00'),
(460,12,'IN',36,'GRN',6,'Demo stock movement','2026-11-30 08:00:00'),
(461,2,'IN',31,'GRN',6,'Demo stock movement','2026-11-30 08:00:00'),
(462,24,'IN',20,'GRN',6,'Demo stock movement','2026-11-30 08:00:00'),
(463,20,'OUT',1,'INV',176,'Demo stock movement','2026-11-30 11:00:00'),
(464,4,'OUT',4,'INV',176,'Demo stock movement','2026-11-30 11:00:00'),
(465,5,'OUT',4,'INV',176,'Demo stock movement','2026-11-30 11:00:00'),
(466,6,'OUT',2,'INV',176,'Demo stock movement','2026-11-30 11:00:00'),
(467,10,'OUT',1,'INV',179,'Demo stock movement','2026-11-30 11:00:00'),
(468,4,'OUT',2,'INV',179,'Demo stock movement','2026-11-30 11:00:00'),
(469,5,'OUT',2,'INV',179,'Demo stock movement','2026-11-30 11:00:00'),
(470,3,'OUT',2,'INV',179,'Demo stock movement','2026-11-30 11:00:00'),
(471,8,'OUT',1,'INV',180,'Demo stock movement','2026-11-30 11:00:00'),
(472,8,'OUT',2,'INV',181,'Demo stock movement','2026-11-30 11:00:00'),
(473,20,'OUT',1,'INV',182,'Demo stock movement','2026-11-30 11:00:00'),
(474,11,'OUT',1,'INV',182,'Demo stock movement','2026-11-30 11:00:00'),
(475,8,'OUT',2,'INV',183,'Demo stock movement','2026-11-30 11:00:00'),
(476,4,'OUT',1,'INV',184,'Demo stock movement','2026-11-30 11:00:00'),
(477,5,'OUT',1,'INV',184,'Demo stock movement','2026-11-30 11:00:00'),
(478,3,'OUT',1,'INV',184,'Demo stock movement','2026-11-30 11:00:00'),
(479,12,'OUT',1,'INV',185,'Demo stock movement','2026-11-30 11:00:00'),
(480,24,'OUT',2,'INV',185,'Demo stock movement','2026-11-30 11:00:00'),
(481,4,'OUT',1,'INV',187,'Demo stock movement','2026-11-30 11:00:00'),
(482,5,'OUT',1,'INV',187,'Demo stock movement','2026-11-30 11:00:00'),
(483,3,'OUT',1,'INV',187,'Demo stock movement','2026-11-30 11:00:00'),
(484,1,'OUT',4,'JOB',41,'Demo stock movement','2026-11-30 10:00:00'),
(485,2,'OUT',4,'JOB',41,'Demo stock movement','2026-11-30 10:00:00'),
(486,6,'OUT',2,'JOB',41,'Demo stock movement','2026-11-30 10:00:00'),
(487,3,'OUT',2,'JOB',41,'Demo stock movement','2026-11-30 10:00:00'),
(488,1,'OUT',4,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(489,2,'OUT',2,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(490,3,'OUT',3.0,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(491,6,'OUT',2,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(492,4,'OUT',2,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(493,5,'OUT',2,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(494,3,'OUT',2,'JOB',42,'Demo stock movement','2026-11-30 10:00:00'),
(495,4,'OUT',1,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(496,5,'OUT',1,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(497,3,'OUT',1,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(498,1,'OUT',2,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(499,2,'OUT',1,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(500,3,'OUT',1.5,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(501,6,'OUT',1,'JOB',44,'Demo stock movement','2026-11-30 10:00:00'),
(502,4,'IN',1,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(503,5,'IN',1,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(504,3,'IN',1,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(505,1,'IN',2,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(506,2,'IN',1,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(507,3,'IN',1.5,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(508,6,'IN',1,'JOB',44,'Demo stock movement','2026-11-30 14:00:00'),
(509,4,'OUT',4,'ORD',41,'Demo stock movement','2026-11-30 10:00:00'),
(510,5,'OUT',4,'ORD',41,'Demo stock movement','2026-11-30 10:00:00'),
(511,6,'OUT',2,'ORD',41,'Demo stock movement','2026-11-30 10:00:00'),
(512,9,'OUT',1,'ORD',42,'Demo stock movement','2026-11-30 10:00:00'),
(513,24,'OUT',2,'ORD',42,'Demo stock movement','2026-11-30 10:00:00'),
(514,9,'OUT',1,'ORD',43,'Demo stock movement','2026-11-30 10:00:00'),
(515,24,'OUT',1,'ORD',44,'Demo stock movement','2026-11-30 10:00:00'),
(516,7,'OUT',2,'ORD',44,'Demo stock movement','2026-11-30 10:00:00'),
(517,24,'IN',1,'ORD',44,'Demo stock movement','2026-11-30 14:00:00'),
(518,7,'IN',2,'ORD',44,'Demo stock movement','2026-11-30 14:00:00'),
(519,8,'OUT',2,'INV',194,'Demo stock movement','2026-12-01 11:00:00'),
(520,8,'OUT',1,'INV',195,'Demo stock movement','2026-12-01 11:00:00'),
(521,1,'OUT',4,'INV',196,'Demo stock movement','2026-12-01 11:00:00'),
(522,2,'OUT',4,'INV',196,'Demo stock movement','2026-12-01 11:00:00'),
(523,6,'OUT',2,'INV',196,'Demo stock movement','2026-12-01 11:00:00'),
(524,3,'OUT',2,'INV',196,'Demo stock movement','2026-12-01 11:00:00'),
(525,20,'OUT',2,'INV',197,'Demo stock movement','2026-12-01 11:00:00'),
(526,24,'OUT',2,'INV',197,'Demo stock movement','2026-12-01 11:00:00'),
(527,21,'OUT',2,'INV',198,'Demo stock movement','2026-12-01 11:00:00'),
(528,10,'OUT',1,'INV',199,'Demo stock movement','2026-12-01 11:00:00'),
(529,1,'OUT',4,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(530,2,'OUT',2,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(531,3,'OUT',3.0,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(532,6,'OUT',2,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(533,1,'OUT',1,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(534,2,'OUT',1,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(535,3,'OUT',0.5,'INV',200,'Demo stock movement','2026-12-01 11:00:00'),
(536,4,'OUT',4,'INV',201,'Demo stock movement','2026-12-01 11:00:00'),
(537,5,'OUT',4,'INV',201,'Demo stock movement','2026-12-01 11:00:00'),
(538,6,'OUT',2,'INV',201,'Demo stock movement','2026-12-01 11:00:00'),
(539,9,'OUT',2,'INV',202,'Demo stock movement','2026-12-01 11:00:00'),
(540,7,'OUT',1,'INV',203,'Demo stock movement','2026-12-01 11:00:00'),
(541,8,'OUT',2,'INV',203,'Demo stock movement','2026-12-01 11:00:00'),
(542,1,'OUT',2,'JOB',46,'Demo stock movement','2026-12-01 10:00:00'),
(543,2,'OUT',2,'JOB',46,'Demo stock movement','2026-12-01 10:00:00'),
(544,6,'OUT',1,'JOB',46,'Demo stock movement','2026-12-01 10:00:00'),
(545,3,'OUT',1,'JOB',46,'Demo stock movement','2026-12-01 10:00:00'),
(546,7,'OUT',2,'JOB',47,'Demo stock movement','2026-12-01 10:00:00'),
(547,1,'OUT',1,'JOB',48,'Demo stock movement','2026-12-01 10:00:00'),
(548,2,'OUT',1,'JOB',48,'Demo stock movement','2026-12-01 10:00:00'),
(549,3,'OUT',0.5,'JOB',48,'Demo stock movement','2026-12-01 10:00:00'),
(550,7,'OUT',2,'JOB',48,'Demo stock movement','2026-12-01 10:00:00'),
(551,8,'OUT',2,'ORD',45,'Demo stock movement','2026-12-01 10:00:00'),
(552,1,'OUT',2,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(553,2,'OUT',1,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(554,3,'OUT',1.5,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(555,6,'OUT',1,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(556,1,'OUT',2,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(557,2,'OUT',2,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(558,6,'OUT',1,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(559,3,'OUT',1,'ORD',46,'Demo stock movement','2026-12-01 10:00:00'),
(560,24,'OUT',2,'ORD',47,'Demo stock movement','2026-12-01 10:00:00'),
(561,24,'OUT',1,'ORD',48,'Demo stock movement','2026-12-01 10:00:00'),
(562,4,'OUT',2,'ORD',48,'Demo stock movement','2026-12-01 10:00:00'),
(563,5,'OUT',2,'ORD',48,'Demo stock movement','2026-12-01 10:00:00'),
(564,6,'OUT',1,'ORD',48,'Demo stock movement','2026-12-01 10:00:00'),
(565,20,'IN',25,'GRN',7,'Demo stock movement','2026-12-02 08:00:00'),
(566,1,'IN',20,'GRN',7,'Demo stock movement','2026-12-02 08:00:00'),
(567,24,'IN',43,'GRN',7,'Demo stock movement','2026-12-02 08:00:00'),
(568,21,'IN',18,'GRN',7,'Demo stock movement','2026-12-02 08:00:00'),
(569,7,'OUT',2,'ADJ',6,'Demo stock movement','2026-12-02 09:00:00'),
(570,24,'OUT',1,'INV',211,'Demo stock movement','2026-12-02 11:00:00'),
(571,10,'OUT',1,'INV',211,'Demo stock movement','2026-12-02 11:00:00'),
(572,1,'OUT',4,'INV',212,'Demo stock movement','2026-12-02 11:00:00'),
(573,2,'OUT',4,'INV',212,'Demo stock movement','2026-12-02 11:00:00'),
(574,6,'OUT',2,'INV',212,'Demo stock movement','2026-12-02 11:00:00'),
(575,3,'OUT',2,'INV',212,'Demo stock movement','2026-12-02 11:00:00'),
(576,1,'IN',4,'INV',212,'Demo stock movement','2026-12-02 14:00:00'),
(577,2,'IN',4,'INV',212,'Demo stock movement','2026-12-02 14:00:00'),
(578,6,'IN',2,'INV',212,'Demo stock movement','2026-12-02 14:00:00'),
(579,3,'IN',2,'INV',212,'Demo stock movement','2026-12-02 14:00:00'),
(580,10,'OUT',1,'INV',213,'Demo stock movement','2026-12-02 11:00:00'),
(581,9,'OUT',2,'INV',214,'Demo stock movement','2026-12-02 11:00:00'),
(582,24,'OUT',1,'INV',214,'Demo stock movement','2026-12-02 11:00:00'),
(583,23,'OUT',2,'INV',217,'Demo stock movement','2026-12-02 11:00:00'),
(584,4,'OUT',4,'INV',217,'Demo stock movement','2026-12-02 11:00:00'),
(585,5,'OUT',4,'INV',217,'Demo stock movement','2026-12-02 11:00:00'),
(586,6,'OUT',2,'INV',217,'Demo stock movement','2026-12-02 11:00:00'),
(587,20,'OUT',1,'INV',218,'Demo stock movement','2026-12-02 11:00:00'),
(588,7,'OUT',2,'INV',219,'Demo stock movement','2026-12-02 11:00:00'),
(589,4,'OUT',2,'INV',220,'Demo stock movement','2026-12-02 11:00:00'),
(590,5,'OUT',2,'INV',220,'Demo stock movement','2026-12-02 11:00:00'),
(591,6,'OUT',1,'INV',220,'Demo stock movement','2026-12-02 11:00:00'),
(592,21,'OUT',2,'INV',220,'Demo stock movement','2026-12-02 11:00:00'),
(593,1,'OUT',4,'INV',222,'Demo stock movement','2026-12-02 11:00:00'),
(594,2,'OUT',4,'INV',222,'Demo stock movement','2026-12-02 11:00:00'),
(595,6,'OUT',2,'INV',222,'Demo stock movement','2026-12-02 11:00:00'),
(596,3,'OUT',2,'INV',222,'Demo stock movement','2026-12-02 11:00:00'),
(597,10,'OUT',1,'JOB',49,'Demo stock movement','2026-12-02 10:00:00'),
(598,10,'OUT',1,'JOB',50,'Demo stock movement','2026-12-02 10:00:00'),
(599,10,'OUT',1,'JOB',51,'Demo stock movement','2026-12-02 10:00:00'),
(600,10,'OUT',1,'JOB',52,'Demo stock movement','2026-12-02 10:00:00');
INSERT INTO `stock_movements` (`id`,`item_id`,`type`,`quantity`,`reference`,`reference_id`,`note`,`created_at`) VALUES
(601,1,'OUT',4,'JOB',52,'Demo stock movement','2026-12-02 10:00:00'),
(602,2,'OUT',2,'JOB',52,'Demo stock movement','2026-12-02 10:00:00'),
(603,3,'OUT',3.0,'JOB',52,'Demo stock movement','2026-12-02 10:00:00'),
(604,6,'OUT',2,'JOB',52,'Demo stock movement','2026-12-02 10:00:00'),
(605,4,'OUT',2,'ORD',49,'Demo stock movement','2026-12-02 10:00:00'),
(606,5,'OUT',2,'ORD',49,'Demo stock movement','2026-12-02 10:00:00'),
(607,3,'OUT',2,'ORD',49,'Demo stock movement','2026-12-02 10:00:00'),
(608,8,'OUT',2,'ORD',50,'Demo stock movement','2026-12-02 10:00:00'),
(609,4,'OUT',2,'ORD',50,'Demo stock movement','2026-12-02 10:00:00'),
(610,5,'OUT',2,'ORD',50,'Demo stock movement','2026-12-02 10:00:00'),
(611,6,'OUT',1,'ORD',50,'Demo stock movement','2026-12-02 10:00:00'),
(612,7,'OUT',1,'ORD',51,'Demo stock movement','2026-12-02 10:00:00'),
(613,4,'OUT',1,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(614,5,'OUT',1,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(615,3,'OUT',1,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(616,1,'OUT',1,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(617,2,'OUT',1,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(618,3,'OUT',0.5,'ORD',52,'Demo stock movement','2026-12-02 10:00:00'),
(619,9,'OUT',2,'INV',229,'Demo stock movement','2026-12-03 11:00:00'),
(620,7,'OUT',1,'INV',230,'Demo stock movement','2026-12-03 11:00:00'),
(621,12,'OUT',1,'INV',231,'Demo stock movement','2026-12-03 11:00:00'),
(622,10,'OUT',1,'INV',232,'Demo stock movement','2026-12-03 11:00:00'),
(623,4,'OUT',1,'INV',232,'Demo stock movement','2026-12-03 11:00:00'),
(624,5,'OUT',1,'INV',232,'Demo stock movement','2026-12-03 11:00:00'),
(625,3,'OUT',1,'INV',232,'Demo stock movement','2026-12-03 11:00:00'),
(626,10,'OUT',1,'INV',233,'Demo stock movement','2026-12-03 11:00:00'),
(627,7,'OUT',1,'INV',234,'Demo stock movement','2026-12-03 11:00:00'),
(628,1,'OUT',4,'INV',236,'Demo stock movement','2026-12-03 11:00:00'),
(629,2,'OUT',2,'INV',236,'Demo stock movement','2026-12-03 11:00:00'),
(630,3,'OUT',3.0,'INV',236,'Demo stock movement','2026-12-03 11:00:00'),
(631,6,'OUT',2,'INV',236,'Demo stock movement','2026-12-03 11:00:00'),
(632,9,'OUT',2,'INV',237,'Demo stock movement','2026-12-03 11:00:00'),
(633,10,'OUT',1,'INV',238,'Demo stock movement','2026-12-03 11:00:00'),
(634,8,'OUT',1,'INV',238,'Demo stock movement','2026-12-03 11:00:00'),
(635,1,'OUT',4,'JOB',53,'Demo stock movement','2026-12-03 10:00:00'),
(636,2,'OUT',4,'JOB',53,'Demo stock movement','2026-12-03 10:00:00'),
(637,6,'OUT',2,'JOB',53,'Demo stock movement','2026-12-03 10:00:00'),
(638,3,'OUT',2,'JOB',53,'Demo stock movement','2026-12-03 10:00:00'),
(639,1,'OUT',4,'JOB',54,'Demo stock movement','2026-12-03 10:00:00'),
(640,2,'OUT',4,'JOB',54,'Demo stock movement','2026-12-03 10:00:00'),
(641,6,'OUT',2,'JOB',54,'Demo stock movement','2026-12-03 10:00:00'),
(642,3,'OUT',2,'JOB',54,'Demo stock movement','2026-12-03 10:00:00'),
(643,8,'OUT',2,'JOB',55,'Demo stock movement','2026-12-03 10:00:00'),
(644,8,'OUT',2,'JOB',56,'Demo stock movement','2026-12-03 10:00:00'),
(645,1,'OUT',1,'JOB',56,'Demo stock movement','2026-12-03 10:00:00'),
(646,2,'OUT',1,'JOB',56,'Demo stock movement','2026-12-03 10:00:00'),
(647,3,'OUT',0.5,'JOB',56,'Demo stock movement','2026-12-03 10:00:00'),
(648,8,'OUT',2,'ORD',53,'Demo stock movement','2026-12-03 10:00:00'),
(649,1,'OUT',2,'ORD',54,'Demo stock movement','2026-12-03 10:00:00'),
(650,2,'OUT',2,'ORD',54,'Demo stock movement','2026-12-03 10:00:00'),
(651,3,'OUT',1.0,'ORD',54,'Demo stock movement','2026-12-03 10:00:00'),
(652,23,'OUT',2,'ORD',54,'Demo stock movement','2026-12-03 10:00:00'),
(653,9,'OUT',2,'ORD',55,'Demo stock movement','2026-12-03 10:00:00'),
(654,12,'OUT',2,'ORD',56,'Demo stock movement','2026-12-03 10:00:00'),
(655,1,'OUT',1,'ORD',56,'Demo stock movement','2026-12-03 10:00:00'),
(656,2,'OUT',1,'ORD',56,'Demo stock movement','2026-12-03 10:00:00'),
(657,3,'OUT',0.5,'ORD',56,'Demo stock movement','2026-12-03 10:00:00');
COMMIT;

-- Persistent company and waybill profile (retained by reset).
CREATE TABLE `mst_company` (
  `id` tinyint UNSIGNED NOT NULL PRIMARY KEY,
  `name` varchar(150) NOT NULL DEFAULT '',
  `subtitle` varchar(200) NOT NULL DEFAULT '',
  `logo` varchar(250) NOT NULL DEFAULT '',
  `contact_1` varchar(30) NOT NULL DEFAULT '',
  `contact_2` varchar(30) NOT NULL DEFAULT '',
  `web_url` varchar(200) NOT NULL DEFAULT '',
  `address` varchar(500) NOT NULL DEFAULT '',
  `warranty_policy_1` varchar(1000) NOT NULL DEFAULT '',
  `warranty_policy_2` varchar(1000) NOT NULL DEFAULT '',
  `warranty_policy_3` varchar(1000) NOT NULL DEFAULT '',
  `warranty_policy_4` varchar(1000) NOT NULL DEFAULT '',
  `warranty_policy_5` varchar(1000) NOT NULL DEFAULT '',
  `waybill_name` varchar(150) NOT NULL DEFAULT '',
  `waybill_subtitle` varchar(200) NOT NULL DEFAULT '',
  `waybill_address` varchar(500) NOT NULL DEFAULT '',
  `waybill_contact_1` varchar(30) NOT NULL DEFAULT '',
  `waybill_contact_2` varchar(30) NOT NULL DEFAULT '',
  `waybill_footer` varchar(500) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

INSERT INTO `mst_company` (`id`,`name`,`subtitle`,`logo`,`contact_1`,`contact_2`,`web_url`,`address`,`waybill_name`,`waybill_subtitle`,`waybill_address`,`waybill_contact_1`,`waybill_contact_2`,`waybill_footer`,`warranty_policy_2`,`warranty_policy_3`,`warranty_policy_4`,`warranty_policy_5`) VALUES
(1,'Demo Business','Technology That Works for You','/app/kchord.png','0000000101','0000000102','example.invalid','Demo Business Address','Demo Dispatch Centre','Delivery Services','Demo Warehouse Address','0000000201','0000000202','Handle with care','Physical damage voids warranty.','Warranty covers manufacturer defects only.','Goods returned subject to warranty terms.','Warranty void if sticker is removed or damaged.');
