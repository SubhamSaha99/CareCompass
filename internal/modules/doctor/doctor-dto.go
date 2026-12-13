package doctor

type AddDoctorDTO struct {
	FullName        string   `json:"full_name" binding:"required,min=2,max=120"`
	Qualifications  []string `json:"qualifications" binding:"required,min=1,max=10,dive,required,max=120"`
	Specialties     []string `json:"specialties" binding:"required,min=1,max=20,dive,required,max=80"`
	Languages       []string `json:"languages" binding:"required,min=1,max=20,dive,required,max=50"`
	ConsultationFee *uint32  `json:"consultation_fee" binding:"required,gte=0"`
}
