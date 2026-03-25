const db = require('./db');

const crearTablas = () => {
  const especialidades = `
    CREATE TABLE IF NOT EXISTS especialidades (
      id INT AUTO_INCREMENT PRIMARY KEY,
      nombre VARCHAR(100) NOT NULL
    );
  `;

  const citas = `
    CREATE TABLE IF NOT EXISTS citas (
      id INT AUTO_INCREMENT PRIMARY KEY,
      paciente_nombre VARCHAR(100) NOT NULL,
      paciente_correo VARCHAR(100) NOT NULL,
      doctor VARCHAR(100) NOT NULL,
      especialidad_id INT NOT NULL,
      fecha_cita DATETIME NOT NULL,
      motivo TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (especialidad_id) REFERENCES especialidades(id)
    );
  `;

  db.query(especialidades, (err) => {
    if (err) {
      console.error('❌ Error al crear tabla especialidades:', err);
    } else {
      console.log('✅ Tabla especialidades lista');

      // Insertar especialidades por defecto
      const insertar = `
        INSERT IGNORE INTO especialidades (id, nombre) VALUES
        (1, 'Medicina General'),
        (2, 'Pediatría'),
        (3, 'Cardiología'),
        (4, 'Dermatología'),
        (5, 'Ginecología');
      `;
      db.query(insertar, () => console.log('✅ Especialidades insertadas'));

      // Crear tabla citas después de especialidades
      db.query(citas, (err) => {
        if (err) {
          console.error('❌ Error al crear tabla citas:', err);
        } else {
          console.log('✅ Tabla citas lista');
        }
      });
    }
  });
};

module.exports = crearTablas;