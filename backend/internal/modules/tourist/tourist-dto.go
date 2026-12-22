package tourist

type TouristAddressDTO struct {
	Street     string `json:"street" binding:"required,min=3,max=200"`
	City       string `json:"city" binding:"required,min=2,max=100"`
	State      uint16 `json:"state" binding:"required"`
	Country    string `json:"country" binding:"required,min=2,max=100"`
	PostalCode uint32 `json:"postal_code" binding:"required"`
}

type UpdateTouristDTO struct {
	FullName *string            `json:"full_name" binding:"omitempty,min=2,max=120"`
	Phone    *string            `json:"phone" binding:"omitempty,min=7,max=20"`
	Address  *TouristAddressDTO `json:"address" binding:"omitempty"`
}
