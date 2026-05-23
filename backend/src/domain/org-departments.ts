/** Stable codes for organizational service departments. */
export const ORG_DEPARTMENT_CODES = [
  "IT",
  "ADMIN_FINANCE",
  "ENERGY",
  "MAINTENANCE",
  "RECEPTION",
] as const;

export type OrgDepartmentCode = (typeof ORG_DEPARTMENT_CODES)[number];

export const ORG_DEPARTMENTS_SEED: {
  code: OrgDepartmentCode;
  nameAr: string;
  nameEn: string;
  sortOrder: number;
  technician: {
    fullName: string;
    email: string;
    department: string;
  };
}[] = [
  {
    code: "IT",
    nameAr: "قسم المعلوماتية والبرمجة والأمن السيبراني",
    nameEn: "IT, Software & Cybersecurity",
    sortOrder: 1,
    technician: {
      fullName: "فني المعلوماتية — أحمد",
      email: "tech-it@sisms.local",
      department: "قسم المعلوماتية والبرمجة والأمن السيبراني",
    },
  },
  {
    code: "ADMIN_FINANCE",
    nameAr: "قسم الإدارة والتعاملات المالية",
    nameEn: "Administration & Financial Affairs",
    sortOrder: 2,
    technician: {
      fullName: "فني الإدارة والمالية — سارة",
      email: "tech-finance@sisms.local",
      department: "قسم الإدارة والتعاملات المالية",
    },
  },
  {
    code: "ENERGY",
    nameAr: "قسم الكهرباء والإشراف على الطاقة البديلة",
    nameEn: "Electrical & Alternative Energy",
    sortOrder: 3,
    technician: {
      fullName: "فني الكهرباء والطاقة — خالد",
      email: "tech-energy@sisms.local",
      department: "قسم الكهرباء والإشراف على الطاقة البديلة",
    },
  },
  {
    code: "MAINTENANCE",
    nameAr: "قسم الصيانة والتعامل مع الآلات",
    nameEn: "Maintenance & Machinery",
    sortOrder: 4,
    technician: {
      fullName: "فني الصيانة والآلات — عمر",
      email: "tech-maintenance@sisms.local",
      department: "قسم الصيانة والتعامل مع الآلات",
    },
  },
  {
    code: "RECEPTION",
    nameAr: "قسم الضيافة واستقبال الزوار",
    nameEn: "Guest Services & Reception",
    sortOrder: 5,
    technician: {
      fullName: "فني الاستقبال والضيافة — نور",
      email: "tech-reception@sisms.local",
      department: "قسم الضيافة واستقبال الزوار",
    },
  },
];
