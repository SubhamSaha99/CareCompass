package doctor

type AddDoctorDTO struct {
	FullName        string   `json:"full_name" binding:"required,min=2,max=120"`
	City            string   `json:"city" binding:"required,min=2,max=100"`
	Country         string   `json:"country" binding:"required,min=2,max=100"`
	State           uint16   `json:"state" binding:"required"`
	Pincode         uint32   `json:"pincode" binding:"required"`
	Qualifications  []string `json:"qualifications" binding:"required,min=1,max=10,dive,required,max=120"`
	Specialties     []string `json:"specialties" binding:"required,min=1,max=20,dive,required,max=80"`
	Languages       []string `json:"languages" binding:"required,min=1,max=20,dive,required,max=50"`
	ConsultationFee *uint32  `json:"consultation_fee" binding:"required,gte=0"`
}

type ListDoctorsQuery struct {
	LastIndex   int      `form:"last_index" binding:"omitempty,gte=0"`
	Limit       int      `form:"limit" binding:"omitempty,gte=1,lte=100"`
	Specialties []string `form:"specialties" binding:"omitempty,max=10,dive,required,max=80"`
	State       *uint16  `form:"state" binding:"omitempty,gte=1"`
	Pincode     *uint32  `form:"pincode" binding:"omitempty,gte=1"`
	Search      string   `form:"search" binding:"omitempty,max=100"`
}

type DoctorListResponseDTO struct {
	Doctors       []Doctor `json:"doctors"`
	LastIndex     int      `json:"last_index"`
	NextLastIndex int      `json:"next_last_index"`
	HasMore       bool     `json:"has_more"`
}
