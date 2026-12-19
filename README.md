# Chinese Auction

A full-stack web application for running a Chinese auction (a raffle-style auction), built with an ASP.NET Core 8 REST API and an Angular 17 client.

## Tech Stack

- **Backend:** C#, ASP.NET Core 8, REST API, SQL Server
- **Frontend:** Angular 17, TypeScript
- **Architecture:** Controllers, Services, Repositories, Migrations, Middleware, Tests

## Project Structure

```
chinese-auction/
├── backend/
│   └── ChineseAuctionApi/    # ASP.NET Core API
├── frontend/
│   └── chinese-auction-client/    # Angular client
└── README.md
```

## Getting Started

### Backend

```bash
cd backend/ChineseAuctionApi
dotnet restore
dotnet run
```

### Frontend

```bash
cd frontend/chinese-auction-client
npm install
ng serve
```

Then open `http://localhost:4200` in your browser.

## Author

Batya, Full Stack Developer (C# / .NET Core, Angular, SQL Server)
GitHub: [bati85424-batya](https://github.com/bati85424-batya)
