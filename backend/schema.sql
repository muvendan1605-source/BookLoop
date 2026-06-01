-- ============================================================================
-- BookLoop — MySQL relational schema
-- (Reference DDL; in practice these tables are created via Django migrations.)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS bookloop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bookloop;

-- ---- Users -----------------------------------------------------------------
CREATE TABLE users (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    username      VARCHAR(150) NOT NULL,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL,          -- hashed (PBKDF2)
    phone         VARCHAR(20)  DEFAULT '',
    location      VARCHAR(120) DEFAULT '',
    bio           TEXT,
    avatar        VARCHAR(255),
    is_active     TINYINT(1)   DEFAULT 1,
    is_staff      TINYINT(1)   DEFAULT 0,
    created_at    DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ---- Categories ------------------------------------------------------------
CREATE TABLE categories (
    id    BIGINT AUTO_INCREMENT PRIMARY KEY,
    name  VARCHAR(60) NOT NULL UNIQUE,
    icon  VARCHAR(10) DEFAULT ''
);

-- ---- Books -----------------------------------------------------------------
CREATE TABLE books (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    title        VARCHAR(200) NOT NULL,
    author       VARCHAR(160) NOT NULL,
    category_id  BIGINT,
    condition    ENUM('New','Good','Used') DEFAULT 'Good',
    price        DECIMAL(8,2) NOT NULL,
    description  TEXT NOT NULL,
    location     VARCHAR(120) NOT NULL,
    image        VARCHAR(255) NOT NULL,
    contact      VARCHAR(120) NOT NULL,
    status       ENUM('Available','Sold') DEFAULT 'Available',
    seller_id    BIGINT NOT NULL,
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_book_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_book_seller   FOREIGN KEY (seller_id)   REFERENCES users(id)      ON DELETE CASCADE,
    INDEX idx_books_status (status),
    INDEX idx_books_category (category_id),
    INDEX idx_books_search (title, author)
);

-- ---- Wishlist (favorites) --------------------------------------------------
CREATE TABLE wishlist (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    book_id     BIGINT NOT NULL,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_book (user_id, book_id),
    CONSTRAINT fk_wish_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_wish_book FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- ---- Buy / contact requests (Orders) --------------------------------------
CREATE TABLE book_requests (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    book_id     BIGINT NOT NULL,
    buyer_id    BIGINT NOT NULL,
    seller_id   BIGINT NOT NULL,
    message     TEXT,
    status      ENUM('Pending','Accepted','Completed','Declined') DEFAULT 'Pending',
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_req_book   FOREIGN KEY (book_id)   REFERENCES books(id) ON DELETE CASCADE,
    CONSTRAINT fk_req_buyer  FOREIGN KEY (buyer_id)  REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_req_seller FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_req_status (status)
);

-- ---- Seed categories -------------------------------------------------------
INSERT INTO categories (name, icon) VALUES
('Fiction','📖'), ('Science','🔬'), ('Technology','💻'), ('Business','📈'),
('History','🏛️'), ('Children','🧸'), ('Self-Help','🌱'), ('Academic','🎓'),
('Comics','🦸'), ('Biography','🧑‍💼');
