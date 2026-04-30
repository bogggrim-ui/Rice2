const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
const envPath = path.join(__dirname, '..', '.env');

console.log("------------------------------------------");
console.log("DANG CHUYEN DOI SANG SQLITE (CHEDO KHONG CAN DOCKER)...");

// 1. Cap nhat schema.prisma
if (fs.existsSync(schemaPath)) {
    let schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Thay doi provider
    schema = schema.replace(/provider\s*=\s*"postgresql"/g, 'provider = "sqlite"');
    
    // Xoa driverAdapters vi SQLite khong can
    schema = schema.replace(/previewFeatures\s*=\s*\["driverAdapters"\]/g, 'previewFeatures = []');
    
    // Thay doi kieu Decimal thanh Float
    schema = schema.replace(/Decimal/g, 'Float');
    
    // XOA TOAN BO cac attribute @db.* (SQLite khong ho tro bat ky native type attribute nao)
    schema = schema.replace(/@db\.[a-zA-Z0-9_]+(\([^)]*\))?/g, '');
    
    // Xu ly loi String[]: SQLite khong ho tro mang (lists of primitive types)
    // Chung ta chuyen String[] thanh String? de test nhanh
    schema = schema.replace(/String\[\]/g, 'String?');
    
    fs.writeFileSync(schemaPath, schema);
    console.log("[+] Da phau thuat triet de prisma/schema.prisma cho SQLite.");
}

// 2. Cap nhat .env
if (fs.existsSync(envPath)) {
    let env = fs.readFileSync(envPath, 'utf8');
    
    // Comment lai cac dong Postgres
    env = env.replace(/^DATABASE_URL=/m, '# DATABASE_URL=');
    env = env.replace(/^DIRECT_URL=/m, '# DIRECT_URL=');
    
    // Them dong SQLite
    if (!env.includes('file:./dev.db')) {
        env = "DATABASE_URL=\"file:./dev.db\"\n" + env;
    }
    
    fs.writeFileSync(envPath, env);
    console.log("[+] Da cap nhat .env sang file:./dev.db");
}

console.log("[!] CHUYEN DOI THANH CONG. HAY CHAY LAI SCRIPT KHOI DONG.");
console.log("------------------------------------------");
