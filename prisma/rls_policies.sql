-- 1. Enable RLS on core tables
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Warehouse" ENABLE ROW LEVEL SECURITY;

-- 2. Warehouse Policy: Agencies can only see their own warehouses
CREATE POLICY "Agencies can only view their own warehouses"
ON "Warehouse"
FOR SELECT
USING (
  auth.uid() = "agencyId" OR 
  EXISTS (SELECT 1 FROM "User" WHERE id = auth.uid() AND role = 'ADMIN')
);

-- 3. Order Policy: Agencies can see orders they fulfilled or placed
CREATE POLICY "Agencies view their relevant orders"
ON "Order"
FOR ALL
USING (
  "userId" = auth.uid() OR
  EXISTS (SELECT 1 FROM "User" WHERE id = auth.uid() AND role = 'ADMIN')
);

-- 4. Audit Log Policy: Only ADMINs can see audit logs
ALTER TABLE "AuditLog" ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins only access audit logs"
ON "AuditLog"
FOR ALL
USING (
  EXISTS (SELECT 1 FROM "User" WHERE id = auth.uid() AND role = 'ADMIN')
);
