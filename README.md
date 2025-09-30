# GO-IMAGO Laravel & React Project

## Project Overview

This is a modern web application built with a **Laravel 12 backend** and a **React.js frontend**. It uses [Inertia.js](https://inertiajs.com/) to seamlessly connect the two parts, allowing for the creation of a fast, single-page application experience with server-side routing and controllers.

-   **Backend**: Laravel provides the core application logic, API routing, and serves the initial HTML page.
-   **Frontend**: React.js, built using [Vite](https://vitejs.dev/), handles the entire user interface, providing a dynamic and responsive experience.
-   **Database**: The application is configured to use a local SQLite database for simple and fast development, but can be easily switched to MySQL or PostgreSQL for production.
-   **External API**: The application communicates with a third-party service at `imago.pcscloud.net` for core data functionalities like user authentication and data retrieval.

---

## Local Development Setup

These instructions detail the process of setting up the project for local development on a Windows machine. This entire process follows standard, industry-best-practices.

### 1. Prerequisites

Before starting, ensure you have the following software installed on your computer:

-   **PHP 8.2+**: Installed via [XAMPP](https://www.apachefriends.org/index.html).
-   **Composer**: The PHP package manager. [Download here](https://getcomposer.org/download/).
-   **Node.js (LTS)**: Includes the `npm` package manager. [Download here](https://nodejs.org/en/download).

### 2. Installation Steps

All commands should be run inside the `go-imago` project directory in a terminal (like Windows PowerShell).

1.  **Install PHP Dependencies:**
    This command reads the `composer.json` file and downloads all the necessary PHP libraries for Laravel.
    ```shell
    composer install
    ```
    *(Note: If Composer is not in your system's PATH, you may need to use `C:\xampp\php\php.exe composer.phar install`)*

2.  **Create Environment File:**
    Copy the example configuration file to create your local `.env` file. This file will store all your secret keys and environment-specific settings.
    ```shell
    copy .env.example .env
    ```

3.  **Generate Application Key:**
    This creates a unique, secure encryption key for your application, which Laravel uses to protect sensitive data.
    ```shell
    php artisan key:generate
    ```

4.  **Configure Database (SQLite):**
    For easy local setup, we use a file-based SQLite database.
    -   Create the database file:
        ```shell
        New-Item -Path 'database/database.sqlite' -ItemType File
        ```
    -   Manually edit the `.env` file to set the database connection:
        ```env
        DB_CONNECTION=sqlite
        ```
        *(Ensure all other `DB_*` variables are removed or commented out with a `#`)*

5.  **Run Database Migrations:**
    This command reads the migration files to create all the necessary tables in your new SQLite database.
    ```shell
    php artisan migrate
    ```

6.  **Install Frontend Dependencies:**
    This command reads the `package.json` file and downloads all the JavaScript libraries (like React and Vite) needed for the user interface.
    ```shell
    npm install
    ```

7.  **Configure External API:**
    For security and flexibility, the credentials for the external Imago API are stored in the `.env` file. Add the following lines to the bottom of your `.env` file:
    ```env
    IMAGO_API_BASE=https://imago.pcscloud.net
    IMAGO_AUTH_HEADER=A9F3X2G7L5Q8W1D6Z
    ```

### 3. Running the Development Servers

To run the application, you need to start two servers simultaneously in two separate terminals.

**Terminal A (Backend Server):**
```shell
php artisan serve
```
*This starts the Laravel backend, typically available at `http://127.0.0.1:8000`.*

**Terminal B (Frontend Server):**
```shell
npm run dev
```
*This starts the Vite server, which compiles the React code and provides instant updates during development.*

Once both servers are running, you can view the application by navigating to **http://127.0.0.1:8000** in your web browser.

---

## Project Structure Highlights

-   **`app/Http/Controllers`**: Contains the PHP classes that handle application logic and data retrieval.
-   **`app/Http/Helpers`**: Includes custom helper classes, such as the `CurlHelper.php` which is responsible for communicating with the external Imago API.
-   **`routes/web.php`**: Defines all the main routes for the application.
-   **`resources/js`**: This is where all the frontend React code, components, and pages are located.
-   **`.env`**: Your local configuration file. It is **never** committed to version control to keep secrets safe.
