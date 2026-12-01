from pydantic import BaseModel, ConfigDict, Field


class TariffsDto(BaseModel):
    month_3: int = Field(..., alias="3_month", ge=0)
    month_6: int = Field(..., alias="6_month", ge=0)
    month_12: int = Field(..., alias="12_month", ge=0)

    model_config = ConfigDict(validate_by_name=True)

