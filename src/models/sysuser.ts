
export interface sysuser {
  uid: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  password: string;
  isActive: boolean;
  createDate: Date;
  passwordSetDate: Date;
  passwordExpired: Date;
  comments: string;
  department: string;
  jobTitle: string;
  picture: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  phoneType: string;
  phone: string;
  phone2Type: string;
  phone2: string;
  shareable: string;
  zip: string;
  outOfOffice: boolean;
  outStartDate: Date;
  outEndDate: Date;
  vendorid: string;
}
