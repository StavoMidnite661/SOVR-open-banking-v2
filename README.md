# Open Banking Platform

This repository contains two main projects:

1.  **Open Banking Documentation**: A documentation site for Stripe's open banking APIs. This project provides comprehensive guides, API references, and other resources for third-party developers.

2.  **Compliant Financial Messaging**: A Solidity smart contract project for compliant financial messaging. This project implements smart contracts for secure and reliable financial transactions.

## Repository Structure

```
├── README.md                    # This file
├── LICENSE                      # MIT License
├── .gitignore                   # Unified gitignore for both projects
├── open-banking-v2-docs/        # Open banking documentation
│   ├── README.md
│   ├── docs/
│   ├── assets/
│   ├── swagger/
│   ├── sovr-frontend/
│   └── v1-eu-docs/
│   └── v1-uk-docs/
└── pAYROLL/                     # Smart contracts project
    ├── compliant-fin-messaging/
    │   ├── package.json
    │   ├── hardhat.config.js
    │   ├── contracts/
    │   ├── scripts/
    │   └── .env.example
```

## Getting Started

### Open Banking Documentation

The Open Banking Documentation is located in the [`open-banking-v2-docs/`](open-banking-v2-docs/) directory.
Refer to the [README](open-banking-v2-docs/README.md) file within that directory for instructions on how to set up and run the documentation site.

### Compliant Financial Messaging

The Compliant Financial Messaging project is located in the [`pAYROLL/compliant-fin-messaging/`](pAYROLL/compliant-fin-messaging/) directory.
This project uses Hardhat for smart contract development and deployment.

#### Prerequisites

-   Node.js
-   Yarn or npm

#### Installation

1.  Navigate to the project directory:

    ```bash
    cd pAYROLL/compliant-fin-messaging/
    ```

2.  Install the dependencies:

    ```bash
    yarn install
    ```

    or

    ```bash
    npm install
    ```

#### Configuration

1.  Create a `.env` file based on the `.env.example` file.
2.  Update the `.env` file with your Alchemy/Infura API key and private key.

#### Deployment

```bash
npx hardhat deploy --network <network>
```

Replace `<network>` with the desired network (e.g., `mumbai`, `polygon`).

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.