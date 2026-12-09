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
exports.ScheduleService = exports.ScheduleStatus = void 0;
const common_1 = require("@nestjs/common");
const database_service_1 = require("../../database/database.service");
var ScheduleStatus;
(function (ScheduleStatus) {
    ScheduleStatus["SCHEDULED"] = "SCHEDULED";
    ScheduleStatus["CANCELLED"] = "CANCELLED";
})(ScheduleStatus || (exports.ScheduleStatus = ScheduleStatus = {}));
const DAYS_ORDER = ['SATURDAY', 'MONDAY', 'WEDNESDAY', 'FRIDAY'];
let ScheduleService = class ScheduleService {
    db;
    constructor(db) {
        this.db = db;
    }
    async getSchedule() {
        return this.db.findMany('SELECT * FROM "TrainingSchedule" ORDER BY CASE "dayOfWeek" WHEN \'SATURDAY\' THEN 1 WHEN \'MONDAY\' THEN 2 WHEN \'WEDNESDAY\' THEN 3 WHEN \'FRIDAY\' THEN 4 END');
    }
    async getScheduleByDay(dayOfWeek) {
        const schedule = await this.db.findOne('SELECT * FROM "TrainingSchedule" WHERE "dayOfWeek" = $1', [dayOfWeek]);
        if (!schedule) {
            throw new common_1.NotFoundException(`No schedule found for day ${dayOfWeek}`);
        }
        return schedule;
    }
    async updateSchedule(dayOfWeek, dto) {
        const existing = await this.db.findOne('SELECT id FROM "TrainingSchedule" WHERE "dayOfWeek" = $1', [dayOfWeek]);
        if (!existing) {
            return this.db.findOne(`INSERT INTO "TrainingSchedule" ("dayOfWeek", time, "isActive", status, notes, "updatedBy")
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`, [
                dayOfWeek,
                new Date(dto.time).toISOString(),
                dto.isActive ?? true,
                dto.status ?? ScheduleStatus.SCHEDULED,
                dto.notes ?? null,
                dto.updatedBy ?? null,
            ]);
        }
        return this.db.findOne(`UPDATE "TrainingSchedule"
       SET time = $2, "isActive" = $3, status = $4, notes = $5, "updatedBy" = $6, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`, [
            dayOfWeek,
            new Date(dto.time).toISOString(),
            dto.isActive ?? true,
            dto.status ?? ScheduleStatus.SCHEDULED,
            dto.notes ?? null,
            dto.updatedBy ?? null,
        ]);
    }
    async cancelSchedule(dayOfWeek, updatedBy) {
        return this.db.findOne(`UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`, [dayOfWeek, ScheduleStatus.CANCELLED, updatedBy ?? null]);
    }
    async activateSchedule(dayOfWeek, updatedBy) {
        return this.db.findOne(`UPDATE "TrainingSchedule"
       SET status = $2, "updatedBy" = $3, "updatedAt" = now()
       WHERE "dayOfWeek" = $1
       RETURNING *`, [dayOfWeek, ScheduleStatus.SCHEDULED, updatedBy ?? null]);
    }
};
exports.ScheduleService = ScheduleService;
exports.ScheduleService = ScheduleService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [database_service_1.DatabaseService])
], ScheduleService);
//# sourceMappingURL=schedule.service.js.map