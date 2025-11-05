/**
 * Command para exportar datos de reportes
 */
class ExportDataCommand {
  constructor({ formato, tipo, filtros = {} }) {
    this.formato = formato;
    this.tipo = tipo; // 'ocupacion', 'usuarios', 'reservas', 'completo'
    this.filtros = filtros;
  }
}

module.exports = ExportDataCommand;

