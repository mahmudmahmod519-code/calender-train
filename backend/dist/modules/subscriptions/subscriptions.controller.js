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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionsController = void 0;
const common_1 = require("@nestjs/common");
const subscriptions_service_1 = require("./subscriptions.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let SubscriptionsController = class SubscriptionsController {
    subs;
    constructor(subs) {
        this.subs = subs;
    }
    create(req) {
        const fs = require('fs');
        fs.appendFileSync('/tmp/debug.log', `CONTROLLER: POST /subscriptions body=${JSON.stringify(req.body)}\n`);
        return this.subs.create(req.body);
    }
    findAll() {
        return this.subs.findAll();
    }
    getStats() {
        return this.subs.getStats();
    }
    async export(res, format = 'csv') {
        const data = await this.subs.findAll();
        const headers = [
            'No.',
            'Player Name',
            'Days Count',
            'Price',
            'Paid At',
            'Notes',
            'Created At',
        ];
        const rows = data.map((item, index) => [
            index + 1,
            item.playerName,
            item.daysCount,
            item.price,
            item.paidAt.toISOString(),
            item.notes ?? '',
            item.createdAt.toISOString(),
        ]);
        if (format === 'xlsx') {
            const csvContent = this.buildCsv(headers, rows);
            res.setHeader('Content-Disposition', `attachment; filename="subscriptions-${new Date().toISOString().slice(0, 10)}.xlsx"`);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            return res.send(csvContent);
        }
        const csvContent = this.buildCsv(headers, rows);
        res.setHeader('Content-Disposition', `attachment; filename="subscriptions-${new Date().toISOString().slice(0, 10)}.csv"`);
        res.setHeader('Content-Type', 'text/csv');
        return res.send(csvContent);
    }
    buildCsv(headers, rows) {
        const escape = (val) => {
            const s = String(val ?? '');
            if (s.includes(',') || s.includes('"') || s.includes('\n')) {
                return '"' + s.replace(/"/g, '""') + '"';
            }
            return s;
        };
        const headerLine = headers.map(escape).join(',');
        const bodyLines = rows.map((row) => row.map(escape).join(',')).join('\n');
        return headerLine + '\n' + bodyLines;
    }
};
exports.SubscriptionsController = SubscriptionsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "create", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "findAll", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], SubscriptionsController.prototype, "getStats", null);
__decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    (0, common_1.Get)('export'),
    __param(0, (0, common_1.Res)()),
    __param(1, (0, common_1.Query)('format')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SubscriptionsController.prototype, "export", null);
exports.SubscriptionsController = SubscriptionsController = __decorate([
    (0, common_1.Controller)('subscriptions'),
    __metadata("design:paramtypes", [subscriptions_service_1.SubscriptionsService])
], SubscriptionsController);
//# sourceMappingURL=subscriptions.controller.js.map