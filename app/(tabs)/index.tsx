import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  Pressable,
  Modal,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { API_CONFIG } from './config'; // Ajustá la ruta según tu estructura

// Tipo del producto (ahora con id como string de UUID)
interface Producto {
  id: string;
  titulo: string;
  precio: string;
  imagen: string; // Ahora es solo string (URI)
  descripcion: string;
  createdAt?: string;
}




const Galeria = () => {
  // Estado de productos (ahora viene del backend)
  const [productos, setProductos] = useState<Producto[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [resizeMode, setResizeMode] = useState('cover');
  const [favoritos, setFavoritos] = useState(new Set<string>());

  const [modalNuevoVisible, setModalNuevoVisible] = useState(false);
  const [nuevoProducto, setNuevoProducto] = useState({
    titulo: '',
    precio: '',
    imagen: '',
    descripcion: '',
  });

  // Cargar productos del backend al montar el componente
  useEffect(() => {
    cargarProductos();
  }, []);




  // Función para cargar productos del backend
  const cargarProductos = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_CONFIG.BASE_URL}/products`);
      
      if (!response.ok) {
        throw new Error('Error al cargar productos');
      }
      
      const data = await response.json();
      setProductos(data);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'No se pudieron cargar los productos');
    } finally {
      setLoading(false);
    }
  };



  // Función para crear nuevo producto
  const crearProducto = async () => {
    // Validación básica
    if (!nuevoProducto.titulo || !nuevoProducto.precio || !nuevoProducto.imagen || !nuevoProducto.descripcion) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(nuevoProducto),
      });

      if (!response.ok) {
        throw new Error('Error al crear producto');
      }

      const productoCreado = await response.json();

      // Actualizar la lista de productos
      setProductos([productoCreado, ...productos]);

      // Limpiar formulario
      setNuevoProducto({
        titulo: '',
        precio: '',
        imagen: '',
        descripcion: '',
      });

      // Cerrar modal
      setModalNuevoVisible(false);

      Alert.alert('Éxito', 'Producto creado correctamente');
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'No se pudo crear el producto');
    }
  };  

  // Filtrar productos por título
  const productosFiltrados = productos.filter(producto =>
    producto.titulo.toLowerCase().includes(textoBusqueda.toLowerCase())
  );

  // Manejar presión en producto (abrir modal)
  const handlePress = (producto: Producto) => {
    setProductoSeleccionado(producto);
    setModalVisible(true);
    setResizeMode('cover');
  };

  // Manejar presión larga (agregar/quitar favorito)
  const handleLongPress = (id: string) => {
    setFavoritos(prev => {
      const newFavoritos = new Set(prev);
      if (newFavoritos.has(id)) {
        newFavoritos.delete(id);
      } else {
        newFavoritos.add(id);
      }
      return newFavoritos;
    });
  };

  // Cambiar resize mode
  const cambiarResizeMode = (modo: 'cover' | 'contain' | 'stretch') => {
    setResizeMode(modo);
  };

  // Renderizar item de producto
  const renderProducto = ({ item }: { item: Producto }) => (
    <Pressable
      style={[
        styles.productoContainer,
        favoritos.has(item.id) && styles.productoFavorito
      ]}
      onPress={() => handlePress(item)}
      onLongPress={() => handleLongPress(item.id)}
    >
      <Image 
        source={{ uri: item.imagen }} 
        style={styles.productoImagen} 
      />
      <View style={styles.productoInfo}>
        <Text style={styles.productoTitulo}>{item.titulo}</Text>
        <Text style={styles.productoPrecio}>{item.precio}</Text>
        {favoritos.has(item.id) && (
          <Text style={styles.favoritoIcono}>❤️</Text>
        )}
      </View>
    </Pressable>
  );

  // Mostrar loading mientras carga
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Cargando productos...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <Text style={styles.titulo}>Galería de Productos</Text>
      
      {/* Buscador */}
      <TextInput
        style={styles.buscador}
        placeholder="Buscar productos..."
        value={textoBusqueda}
        onChangeText={setTextoBusqueda}
      />
      {/* Botón Nuevo Producto */}
      <Pressable
        style={styles.nuevoBtn}
        onPress={() => setModalNuevoVisible(true)}
      >
        <Text style={styles.nuevoBtnText}>+ Nuevo Producto</Text>
      </Pressable>

      {/* Lista de productos */}
      <FlatList
        data={productosFiltrados}
        renderItem={renderProducto}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
      />

      {/* Modal de detalle */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {productoSeleccionado && (
              <>
                {/* Imagen con resize mode dinámico */}
                <Image
                  source={{ uri: productoSeleccionado.imagen }}
                  style={styles.modalImagen}
                  resizeMode={resizeMode as any}
                />
                
                {/* Información del producto */}
                <Text style={styles.modalTitulo}>{productoSeleccionado.titulo}</Text>
                <Text style={styles.modalPrecio}>{productoSeleccionado.precio}</Text>
                <Text style={styles.modalDescripcion}>{productoSeleccionado.descripcion}</Text>
                
                {/* Botones para cambiar resize mode */}
                <View style={styles.resizeModeContainer}>
                  <Text style={styles.resizeModeLabel}>Modo de imagen:</Text>
                  <View style={styles.resizeModeButtons}>
                    <Pressable
                      style={[styles.resizeModeBtn, resizeMode === 'cover' && styles.resizeModeBtnActive]}
                      onPress={() => cambiarResizeMode('cover')}
                    >
                      <Text style={[styles.resizeModeBtnText, resizeMode === 'cover' && styles.resizeModeBtnTextActive]}>
                        Cover
                      </Text>
                    </Pressable>
                    <Pressable
                      style={[styles.resizeModeBtn, resizeMode === 'contain' && styles.resizeModeBtnActive]}
                      onPress={() => cambiarResizeMode('contain')}
                    >
                      <Text style={[styles.resizeModeBtnText, resizeMode === 'contain' && styles.resizeModeBtnTextActive]}>
                        Contain
                      </Text>
                    </Pressable>
                    <Pressable
                      style={[styles.resizeModeBtn, resizeMode === 'stretch' && styles.resizeModeBtnActive]}
                      onPress={() => cambiarResizeMode('stretch')}
                    >
                      <Text style={[styles.resizeModeBtnText, resizeMode === 'stretch' && styles.resizeModeBtnTextActive]}>
                        Stretch
                      </Text>
                    </Pressable>
                  </View>
                </View>
                
                {/* Botón cerrar */}
                <Pressable
                  style={styles.cerrarBtn}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cerrarBtnText}>Cerrar</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
      {/* Modal de Nuevo Producto */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalNuevoVisible}
        onRequestClose={() => setModalNuevoVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitulo}>Nuevo Producto</Text>

            <TextInput
              style={styles.input}
              placeholder="Título del producto"
              value={nuevoProducto.titulo}
              onChangeText={(text) => setNuevoProducto({...nuevoProducto, titulo: text})}
            />

            <TextInput
              style={styles.input}
              placeholder="Precio (ej: $299)"
              value={nuevoProducto.precio}
              onChangeText={(text) => setNuevoProducto({...nuevoProducto, precio: text})}
            />

            <TextInput
              style={styles.input}
              placeholder="URL de la imagen"
              value={nuevoProducto.imagen}
              onChangeText={(text) => setNuevoProducto({...nuevoProducto, imagen: text})}
            />

            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Descripción"
              value={nuevoProducto.descripcion}
              onChangeText={(text) => setNuevoProducto({...nuevoProducto, descripcion: text})}
              multiline
              numberOfLines={4}
            />

            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  setModalNuevoVisible(false);
                  setNuevoProducto({ titulo: '', precio: '', imagen: '', descripcion: '' });
                }}
              >
                <Text style={styles.cancelBtnText}>Cancelar</Text>
              </Pressable>
              
              <Pressable
                style={[styles.modalBtn, styles.guardarBtn]}
                onPress={crearProducto}
              >
                <Text style={styles.guardarBtnText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
    color: '#333',
  },
  buscador: {
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 25,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  lista: {
    padding: 10,
  },
  productoContainer: {
    flex: 1,
    backgroundColor: '#fff',
    margin: 5,
    borderRadius: 10,
    padding: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  productoFavorito: {
    borderColor: '#ff6b6b',
    borderWidth: 2,
    backgroundColor: '#fff5f5',
  },
  productoImagen: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  productoInfo: {
    alignItems: 'center',
  },
  productoTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
    color: '#333',
  },
  productoPrecio: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  favoritoIcono: {
    position: 'absolute',
    top: -25,
    right: 5,
    fontSize: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  modalImagen: {
    width: 250,
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  modalPrecio: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  modalDescripcion: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 20,
    lineHeight: 20,
  },
  resizeModeContainer: {
    width: '100%',
    marginBottom: 20,
  },
  resizeModeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  resizeModeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  resizeModeBtn: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  resizeModeBtnActive: {
    backgroundColor: '#007AFF',
  },
  resizeModeBtnText: {
    color: '#007AFF',
    fontSize: 12,
    fontWeight: '500',
  },
  resizeModeBtnTextActive: {
    color: '#fff',
  },
  cerrarBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  cerrarBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  nuevoBtn: {
  backgroundColor: '#007AFF',
  marginHorizontal: 20,
  marginBottom: 15,
  paddingVertical: 15,
  borderRadius: 10,
  alignItems: 'center',
  },
  nuevoBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  inputMultiline: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelBtn: {
    backgroundColor: '#f0f0f0',
  },
  cancelBtnText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  guardarBtn: {
    backgroundColor: '#007AFF',
  },
  guardarBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Galeria;