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
exports.SubscriptionsService = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../../database/database.service");
let SubscriptionsService = class SubscriptionsService {
    db;
    constructor(db) {
        this.db = db;
    }
    async create(dto) {
        console.log('DTO price raw:', dto.price, 'type:', typeof dto.price);
        const price = parseFloat(dto.price);
        console.log('Parsed price:', price, 'isNaN:', isNaN(price));
        if (isNaN(price) || price < 0) {
            throw new Error('Invalid price');
        }
        return this.db.findOne(`INSERT INTO "SubscriptionPayment"
       ("playerName", "daysCount", price, "paidAt", notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`, [
            dto.playerName,
            dto.daysCount,
            price,
            new Date(dto.paidAt).toISOString(),
            dto.notes ?? null,
        ]);
    }
    async findAll() {
        return this.db.findMany('SELECT * FROM "SubscriptionPayment" ORDER BY "createdAt" DESC');
    }
    async findByPlayer(playerName) {
        return this.db.findMany('SELECT * FROM "SubscriptionPayment" WHERE "playerName" = $1 ORDER BY "createdAt" DESC', [playerName]);
    }
    async getStats() {
        const result = await this.db.findOne(`SELECT COUNT(*) as total_records,
              COALESCE(SUM(price)::text, '0') as total_revenue
       FROM "SubscriptionPayment"`);
        return {
            totalRecords: parseInt(result.total_records, 10),
            totalRevenue: parseFloat(result.total_revenue),
        };
    }
};
exports.SubscriptionsService = SubscriptionsService;
exports.SubscriptionsService = SubscriptionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], SubscriptionsService);
//# sourceMappingURL=subscriptions.service.js.map