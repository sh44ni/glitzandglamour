// Every business write receives a short transaction and database audit context.
// Explicit transactions retain their original atomicity, including array form.
export {auditedPrisma as prisma} from './crm/database';
