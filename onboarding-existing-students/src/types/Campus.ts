export interface InputCampus {
  campusName: string;
  shortCode: string;
  location: string;
}

export interface Campus {
  _id: string;
  campusName: string;
  shortCode: string;
  location: string;
  updatedAt: Date | string;
}
