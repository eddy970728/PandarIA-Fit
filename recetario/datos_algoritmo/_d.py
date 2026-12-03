# Nuevos datos para el algoritmo de PandarIA: consejos de cocina y de alimentación sacados de los libros fuente.
# Cada consejo está redactado por PandarIA (no se copia el texto del libro) y lleva su fuente.
# tipo: cocina | conservacion | higiene | compra | nutricion | salud | infancia | deporte
# valor (revisión de PandarIA frente a la evidencia actual):
#   ok      = coincide con guías y evidencia actuales; se puede usar tal cual.
#   matizar = la idea sirve, pero exagera o necesita una aclaración (ver «nota»).
#   no_usar = no tiene respaldo o está desactualizado; se guarda solo como registro.
def D(id, tipo, tema, consejo, fuente, valor='ok', nota='', pais=''):
    return dict(id=id, tipo=tipo, tema=tema, consejo=consejo, fuente=fuente, valor=valor, nota=nota, pais=pais)
