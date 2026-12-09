"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DatabaseService = void 0;
const pg_1 = require("pg");
const common_1 = require("@nestjs/common");
let DatabaseService = class DatabaseService {
    pool;
    constructor() {
        this.pool = new pg_1.Pool({
            host: process.env.PG_HOST ?? 'localhost',
            port: parseInt(process.env.PG_PORT ?? '5432', 10),
            user: process.env.PG_USER ?? 'admin',
            password: process.env.PG_PASSWORD ?? 'admin123',
            database: process.env.PG_DATABASE ?? 'training_db',
        });
    }
    async onModuleInit() {
        await this.query('SELECT 1');
    }
    async onModuleDestroy() {
        await this.pool.end();
    }
    query(text, params) {
        console.log('SQL:', text.substring(0, 120), 'PARAMS:', params);
        return this.pool.query(text, params);
    }
    async getClient() {
        return this.pool.connect();
    }
    async findOne(text, params) {
        const res = await this.pool.query(text, params);
        return res.rows[0] ?? null;
    }
    async findMany(text, params) {
        const res = await this.pool.query(text, params);
        return res.rows;
    }
};
exports.DatabaseService = DatabaseService;
exports.DatabaseService = DatabaseService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], DatabaseService);
//# sourceMappingURL=database.service.js.map