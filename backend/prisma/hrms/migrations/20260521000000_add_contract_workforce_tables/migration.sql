-- Contract Workforce: employees, attendance cards, mappings, punch logs

CREATE TABLE "ContractEmployee" (
    "id" SERIAL NOT NULL,
    "serviceProviderID" INTEGER,
    "companyID" INTEGER,
    "branchesID" INTEGER,
    "contractorID" INTEGER,
    "employeeCode" VARCHAR(50),
    "firstName" VARCHAR(100),
    "lastName" VARCHAR(100),
    "mobileNo" VARCHAR(20),
    "email" VARCHAR(150),
    "idProofType" VARCHAR(50),
    "idNo" VARCHAR(100),
    "skill" VARCHAR(100),
    "remark" TEXT,
    "wef" DATE,
    "status" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ContractEmployee_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AttendanceCard" (
    "id" SERIAL NOT NULL,
    "cardNumber" VARCHAR(100) NOT NULL,
    "cardType" VARCHAR(50),
    "attendeeType" VARCHAR(50),
    "status" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AttendanceCard_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AttendeeMapping" (
    "id" SERIAL NOT NULL,
    "contractEmployeeID" INTEGER,
    "cardID" INTEGER,
    "attendeeType" VARCHAR(50),
    "fullName" VARCHAR(200),
    "mobileNo" VARCHAR(20),
    "email" VARCHAR(150),
    "idProofType" VARCHAR(50),
    "idNo" VARCHAR(100),
    "wef" DATE,
    "isActive" BOOLEAN DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "AttendeeMapping_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ContractAttendanceLog" (
    "id" SERIAL NOT NULL,
    "attendeeMappingID" INTEGER,
    "cardID" INTEGER,
    "punchTime" TIMESTAMP(6),
    "punchType" VARCHAR(20),
    "deviceID" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContractAttendanceLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "AttendanceCard_cardNumber_key" ON "AttendanceCard"("cardNumber");

CREATE INDEX "ContractEmployee_companyID_idx" ON "ContractEmployee"("companyID");
CREATE INDEX "ContractEmployee_branchesID_idx" ON "ContractEmployee"("branchesID");
CREATE INDEX "ContractEmployee_contractorID_idx" ON "ContractEmployee"("contractorID");

CREATE INDEX "AttendeeMapping_contractEmployeeID_idx" ON "AttendeeMapping"("contractEmployeeID");
CREATE INDEX "AttendeeMapping_cardID_idx" ON "AttendeeMapping"("cardID");

CREATE INDEX "ContractAttendanceLog_attendeeMappingID_idx" ON "ContractAttendanceLog"("attendeeMappingID");
CREATE INDEX "ContractAttendanceLog_cardID_idx" ON "ContractAttendanceLog"("cardID");
CREATE INDEX "ContractAttendanceLog_deviceID_idx" ON "ContractAttendanceLog"("deviceID");

ALTER TABLE "ContractEmployee" ADD CONSTRAINT "ContractEmployee_companyID_fkey" FOREIGN KEY ("companyID") REFERENCES "Company"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "ContractEmployee" ADD CONSTRAINT "ContractEmployee_branchesID_fkey" FOREIGN KEY ("branchesID") REFERENCES "Branches"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "ContractEmployee" ADD CONSTRAINT "ContractEmployee_contractorID_fkey" FOREIGN KEY ("contractorID") REFERENCES "Contractors"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "AttendeeMapping" ADD CONSTRAINT "AttendeeMapping_contractEmployeeID_fkey" FOREIGN KEY ("contractEmployeeID") REFERENCES "ContractEmployee"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "AttendeeMapping" ADD CONSTRAINT "AttendeeMapping_cardID_fkey" FOREIGN KEY ("cardID") REFERENCES "AttendanceCard"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;

ALTER TABLE "ContractAttendanceLog" ADD CONSTRAINT "ContractAttendanceLog_attendeeMappingID_fkey" FOREIGN KEY ("attendeeMappingID") REFERENCES "AttendeeMapping"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "ContractAttendanceLog" ADD CONSTRAINT "ContractAttendanceLog_cardID_fkey" FOREIGN KEY ("cardID") REFERENCES "AttendanceCard"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
ALTER TABLE "ContractAttendanceLog" ADD CONSTRAINT "ContractAttendanceLog_deviceID_fkey" FOREIGN KEY ("deviceID") REFERENCES "Devices"("id") ON DELETE NO ACTION ON UPDATE NO ACTION;
