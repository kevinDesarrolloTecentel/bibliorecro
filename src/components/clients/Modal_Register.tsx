import usePersonaRegister, { UsePersonaRegisterProps } from "@/hooks/tab-persona/usePersonaRegister"
import {
    cilContact,
    cilEnvelopeClosed,
    cilExitToApp,
    cilGlobeAlt,
    cilHeart,
    cilImage,
    cilLocationPin,
    cilMobile,
    cilPeople,
    cilPhone,
    cilSave,
    cilUser,
    cilUserPlus
} from "@coreui/icons"
import CIcon from "@coreui/icons-react"
import {
    CButton,
    CCol,
    CDatePicker,
    CForm,
    CFormInput,
    CFormSelect,
    CFormTextarea,
    CInputGroup,
    CInputGroupText,
    CModal,
    CModalBody,
    CModalFooter,
    CModalHeader,
    CModalTitle,
    CSpinner
} from "@coreui/react-pro"
import { aFechaLocal } from "@/utils/dateUtils"

interface ModalRegisterProps extends UsePersonaRegisterProps { }

const Modal_Register = (props: ModalRegisterProps) => {
    const {
        isVisible,
        formData,
        errors,
        loading,
        tiposIdentificacion,
        nacionalidades,
        generos,
        estadosCiviles,
        handleChange,
        handleDateChange,
        handleBlur,
        handleClose,
        handleSubmit,
        previewFoto,
        handleFotoChange,
        canGuardar,
        datePickerKey,
    } = usePersonaRegister(props)

    return (
        <CModal
            size="xl"
            visible={isVisible}
            onClose={handleClose}
            aria-labelledby="ModalRegistroUsuarioLabel"
            scrollable
            backdrop="static"
        >
            <CModalHeader closeButton className="bg-body">
                <CModalTitle id="ModalRegistroUsuarioLabel" className="d-flex align-items-center gap-2 fs-5 fw-bold">
                    <CIcon icon={cilUserPlus} size="lg" />
                    <span>Registro de Nuevo Usuario</span>
                </CModalTitle>
            </CModalHeader>

            <CModalBody className="px-3 px-md-4 py-3">
                <CForm id="formRegistroUsuario" onSubmit={handleSubmit} noValidate className="row g-3">
                    <CCol xs={12} className="mt-2">
                        <div className="d-flex align-items-center gap-2 pb-2 border-bottom fw-bold text-secondary">
                            <CIcon icon={cilUser} />
                            <span>DATOS PERSONALES DEL USUARIO</span>
                        </div>
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <label className="form-label small fw-semibold text-muted">Tipo de Identificación <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilContact} />
                            </CInputGroupText>
                            <CFormSelect
                                name="ID_TIPOIDENTIFICACION"
                                value={String(formData.ID_TIPOIDENTIFICACION || '')}
                                onChange={handleChange}
                                onBlur={() => handleBlur('ID_TIPOIDENTIFICACION')}
                                invalid={!!errors.ID_TIPOIDENTIFICACION}
                            >
                                <option value="">Seleccione tipo...</option>
                                {tiposIdentificacion.map(tipo => (
                                    <option key={tipo.ID_TIPOIDENTIFICACION} value={tipo.ID_TIPOIDENTIFICACION}>
                                        {tipo.NOMBRE_TIPOIDENTIFICACION}
                                    </option>
                                ))}
                            </CFormSelect>
                        </CInputGroup>
                        {errors.ID_TIPOIDENTIFICACION && (
                            <div className="text-danger small mt-1">{errors.ID_TIPOIDENTIFICACION}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <label className="form-label small fw-semibold text-muted mb-0">Nº de Identificación <span className="text-danger">*</span></label>
                        </div>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilContact} />
                            </CInputGroupText>
                            <CFormInput
                                type="text"
                                inputMode={
                                    tiposIdentificacion
                                        .find((t) => String(t.ID_TIPOIDENTIFICACION) === String(formData.ID_TIPOIDENTIFICACION))
                                        ?.NOMBRE_TIPOIDENTIFICACION?.toLowerCase()
                                        .includes('pasaporte')
                                        ? 'text'
                                        : 'numeric'
                                }
                                maxLength={
                                    tiposIdentificacion
                                        .find((t) => String(t.ID_TIPOIDENTIFICACION) === String(formData.ID_TIPOIDENTIFICACION))
                                        ?.NOMBRE_TIPOIDENTIFICACION?.toLowerCase()
                                        .includes('pasaporte')
                                        ? 13
                                        : 10
                                }
                                name="IDENTIFICACION_PERSONA"
                                placeholder={
                                    tiposIdentificacion
                                        .find((t) => String(t.ID_TIPOIDENTIFICACION) === String(formData.ID_TIPOIDENTIFICACION))
                                        ?.NOMBRE_TIPOIDENTIFICACION?.toLowerCase()
                                        .includes('pasaporte')
                                        ? 'Ej: AB123456'
                                        : 'Ej: 1725608090'
                                }
                                value={formData.IDENTIFICACION_PERSONA || ''}
                                onChange={handleChange}
                                onBlur={() => handleBlur('IDENTIFICACION_PERSONA')}
                                invalid={!!errors.IDENTIFICACION_PERSONA}
                                style={
                                    tiposIdentificacion
                                        .find((t) => String(t.ID_TIPOIDENTIFICACION) === String(formData.ID_TIPOIDENTIFICACION))
                                        ?.NOMBRE_TIPOIDENTIFICACION?.toLowerCase()
                                        .includes('pasaporte')
                                        ? { textTransform: 'uppercase' }
                                        : undefined
                                }
                            />
                        </CInputGroup>
                        {errors.IDENTIFICACION_PERSONA && (
                            <div className="text-danger small mt-1">{errors.IDENTIFICACION_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <label className="form-label small fw-semibold text-muted">Fecha de Nacimiento <span className="text-danger">*</span></label>
                        <CDatePicker
                            key={datePickerKey}
                            locale="es-ES"
                            inputReadOnly
                            placeholder="Seleccione fecha"
                            date={aFechaLocal(formData.FECHA_PERSONA)}
                            maxDate={new Date()}
                            onDateChange={(val) => handleDateChange(val)}
                            cleaner
                            invalid={!!errors.FECHA_PERSONA}
                        />
                        {errors.FECHA_PERSONA && (
                            <div className="text-danger small mt-1">{errors.FECHA_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} md={6}>
                        <label className="form-label small fw-semibold text-muted" >Nombres: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                                type="text"
                                name="NOMBRE_PERSONA"
                                placeholder="Ej: JUAN CARLOS"
                                value={formData.NOMBRE_PERSONA || ''}
                                maxLength={25}
                                onChange={handleChange}
                                onBlur={() => handleBlur('NOMBRE_PERSONA')}
                                invalid={!!errors.NOMBRE_PERSONA}
                                style={{ textTransform: 'uppercase' }}
                            />
                        </CInputGroup>
                        {errors.NOMBRE_PERSONA && (
                            <div className="text-danger small mt-1">{errors.NOMBRE_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} md={6}>
                        <label className="form-label small fw-semibold text-muted">Apellidos: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilUser} />
                            </CInputGroupText>
                            <CFormInput
                                type="text"
                                name="APELLIDO_PERSONA"
                                placeholder="Ej: PÉREZ GÓMEZ"
                                value={formData.APELLIDO_PERSONA || ''}
                                maxLength={25}
                                onChange={handleChange}
                                onBlur={() => handleBlur('APELLIDO_PERSONA')}
                                invalid={!!errors.APELLIDO_PERSONA}
                                style={{ textTransform: 'uppercase' }}
                            />
                        </CInputGroup>
                        {errors.APELLIDO_PERSONA && (
                            <div className="text-danger small mt-1">{errors.APELLIDO_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <label className="form-label small fw-semibold text-muted">Nacionalidad: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilGlobeAlt} />
                            </CInputGroupText>
                            <CFormSelect
                                name="ID_NACIONALIDAD"
                                value={String(formData.ID_NACIONALIDAD || '')}
                                onChange={handleChange}
                                onBlur={() => handleBlur('ID_NACIONALIDAD')}
                                invalid={!!errors.ID_NACIONALIDAD}
                            >
                                <option value="">Seleccione nacionalidad...</option>
                                {nacionalidades.map(nac => (
                                    <option key={nac.ID_NACIONALIDAD} value={nac.ID_NACIONALIDAD}>
                                        {nac.NOMBRE_NACIONALIDAD}
                                    </option>
                                ))}
                            </CFormSelect>
                        </CInputGroup>
                        {errors.ID_NACIONALIDAD && (
                            <div className="text-danger small mt-1">{errors.ID_NACIONALIDAD}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <label className="form-label small fw-semibold text-muted">Género: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilPeople} />
                            </CInputGroupText>
                            <CFormSelect
                                name="ID_GENERO"
                                value={String(formData.ID_GENERO || '')}
                                onChange={handleChange}
                                onBlur={() => handleBlur('ID_GENERO')}
                                invalid={!!errors.ID_GENERO}
                            >
                                <option value="">Seleccione género...</option>
                                {generos.map(gen => (
                                    <option key={gen.ID_GENERO} value={gen.ID_GENERO}>
                                        {gen.NOMBRE_GENERO}
                                    </option>
                                ))}
                            </CFormSelect>
                        </CInputGroup>
                        {errors.ID_GENERO && (
                            <div className="text-danger small mt-1">{errors.ID_GENERO}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <label className="form-label small fw-semibold text-muted">Estado Civil: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilHeart} />
                            </CInputGroupText>
                            <CFormSelect
                                name="ID_ESTADOCIVIL"
                                value={String(formData.ID_ESTADOCIVIL || '')}
                                onChange={handleChange}
                                onBlur={() => handleBlur('ID_ESTADOCIVIL')}
                                invalid={!!errors.ID_ESTADOCIVIL}
                            >
                                <option value="">Seleccione estado civil...</option>
                                {estadosCiviles.map(est => (
                                    <option key={est.ID_ESTADOCIVIL} value={est.ID_ESTADOCIVIL}>
                                        {est.NOMBRE_ESTADOCIVIL}
                                    </option>
                                ))}
                            </CFormSelect>
                        </CInputGroup>
                        {errors.ID_ESTADOCIVIL && (
                            <div className="text-danger small mt-1">{errors.ID_ESTADOCIVIL}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={12}>
                        <label className="form-label small fw-semibold text-muted">Foto del Usuario: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilImage} />
                            </CInputGroupText>
                            <CFormInput
                                type="file"
                                name="FOTO_PERSONA"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleFotoChange}
                                invalid={!!errors.FOTO_PERSONA}
                            />
                        </CInputGroup>
                        {errors.FOTO_PERSONA && (
                            <div className="text-danger small mt-1">{errors.FOTO_PERSONA}</div>
                        )}
                        {previewFoto && (
                            <div className="mt-2 d-flex align-items-center gap-3 p-2 rounded border shadow-sm">
                                <img
                                    src={previewFoto}
                                    alt="Vista previa"
                                    className="rounded-circle border-solid border-2 border-primary shadow-sm object-fit-cover"
                                    style={{ width: '75px', height: '75px' }}
                                />
                                <div>
                                    <span className="fw-semibold d-block small text-muted">Vista previa seleccionada</span>
                                    <span className="text-muted small">Esta imagen se asociará al nuevo usuario.</span>
                                </div>
                            </div>
                        )}
                    </CCol>
                    <CCol xs={12}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <label className="form-label small fw-semibold text-muted mb-0">Descripción / Detalle:</label>
                            <span className="small text-muted font-monospace" style={{ fontSize: '0.72rem' }}>
                                {(formData.DETALLE_PERSONA || '').length}/255
                            </span>
                        </div>
                        <CFormTextarea
                            name="DETALLE_PERSONA"
                            maxLength={255}
                            placeholder="Ingrese información adicional del usuario (máx. 255 caracteres)..."
                            rows={3}
                            value={formData.DETALLE_PERSONA || ''}
                            onChange={handleChange}
                            onBlur={() => handleBlur('DETALLE_PERSONA')}
                            invalid={!!errors.DETALLE_PERSONA}
                        />
                        {errors.DETALLE_PERSONA && (
                            <div className="text-danger small mt-1">{errors.DETALLE_PERSONA}</div>
                        )}
                    </CCol>
                    <CCol xs={12} className="mt-4">
                        <div className="d-flex align-items-center gap-2 pb-2 border-bottom fw-bold text-secondary">
                            <CIcon icon={cilLocationPin} />
                            <span>DATOS DE CONTACTO Y UBICACIÓN</span>
                        </div>
                    </CCol>

                    <CCol xs={12} md={4}>
                        <label className="form-label small fw-semibold text-muted">Correo Electrónico: <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilEnvelopeClosed} />
                            </CInputGroupText>
                            <CFormInput
                                type="email"
                                name="CORREO_PERSONA"
                                placeholder="Ej: usuario@correo.com"
                                value={formData.CORREO_PERSONA || ''}
                                onChange={handleChange}
                                maxLength={100}
                                onBlur={() => handleBlur('CORREO_PERSONA')}
                                invalid={!!errors.CORREO_PERSONA}
                            />
                        </CInputGroup>
                        {errors.CORREO_PERSONA && (
                            <div className="text-danger small mt-1">{errors.CORREO_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <label className="form-label small fw-semibold text-muted mb-0">Teléfono fijo: <span className="text-danger">*</span></label>
                        </div>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilPhone} />
                            </CInputGroupText>
                            <CFormInput
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                name="TELEFONO_PERSONA"
                                placeholder="Ej: 2073303 o 022345678"
                                value={formData.TELEFONO_PERSONA || ''}
                                onChange={handleChange}
                                onBlur={() => handleBlur('TELEFONO_PERSONA')}
                                invalid={!!errors.TELEFONO_PERSONA}
                            />
                        </CInputGroup>
                        {errors.TELEFONO_PERSONA && (
                            <div className="text-danger small mt-1">{errors.TELEFONO_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12} sm={6} md={4}>
                        <div className="d-flex justify-content-between align-items-center mb-1">
                            <label className="form-label small fw-semibold text-muted mb-0">Teléfono Celular: <span className="text-danger">*</span></label>
                        </div>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilMobile} />
                            </CInputGroupText>
                            <CFormInput
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                name="CELULAR_PERSONA"
                                placeholder="Ej: 0991234567"
                                value={formData.CELULAR_PERSONA || ''}
                                onChange={handleChange}
                                onBlur={() => handleBlur('CELULAR_PERSONA')}
                                invalid={!!errors.CELULAR_PERSONA}
                            />
                        </CInputGroup>
                        {errors.CELULAR_PERSONA && (
                            <div className="text-danger small mt-1">{errors.CELULAR_PERSONA}</div>
                        )}
                    </CCol>

                    <CCol xs={12}>
                        <label className="form-label small fw-semibold text-muted">Dirección Domiciliaria <span className="text-danger">*</span></label>
                        <CInputGroup>
                            <CInputGroupText>
                                <CIcon icon={cilLocationPin} />
                            </CInputGroupText>
                            <CFormInput
                                type="text"
                                name="DIRECCION_PERSONA"
                                placeholder="Ej: Av. Maldonado y El Recreo, Quito"
                                value={formData.DIRECCION_PERSONA || ''}
                                maxLength={250}
                                onChange={handleChange}
                                onBlur={() => handleBlur('DIRECCION_PERSONA')}
                                invalid={!!errors.DIRECCION_PERSONA}
                            />
                        </CInputGroup>
                        {errors.DIRECCION_PERSONA && (
                            <div className="text-danger small mt-1">{errors.DIRECCION_PERSONA}</div>
                        )}
                    </CCol>
                </CForm>
            </CModalBody>

            <CModalFooter className="bg-body d-flex justify-content-end gap-2">
                <CButton
                    color="danger"
                    variant="outline"
                    size="sm"
                    className="hover:text-white shadow-sm"
                    disabled={loading}
                    onClick={(e) => {
                        (e.currentTarget as HTMLElement)?.blur()
                        handleClose()
                    }}
                >
                    <CIcon icon={cilExitToApp} className="me-1" />
                    Cancelar
                </CButton>
                {canGuardar && (
                    <CButton
                        color="success"
                        variant="outline"
                        type="submit"
                        size="sm"
                        form="formRegistroUsuario"
                        disabled={loading}
                        className="hover:text-white shadow-sm"
                        onClick={(e) => {
                            (e.currentTarget as HTMLElement)?.blur()
                        }}
                    >
                        {loading ? (
                            <>
                                <CSpinner size="sm" className="me-1" />
                                Guardando...
                            </>
                        ) : (
                            <>
                                <CIcon icon={cilSave} className="me-1" />
                                <span>Guardar Usuario</span>
                            </>
                        )}
                    </CButton>
                )}
            </CModalFooter>
        </CModal>
    )
}

export default Modal_Register