import React, { useState } from 'react';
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
} from 'react-native';

const Galeria = () => {
  // Datos de productos (con imagen local y por URI)
  const [productos] = useState([
    {
      id: '1',
      titulo: 'Laptop Gaming',
      precio: '$1299',
      imagen: { uri: 'https://www.asus.com/media/Odin/Websites/global/ProductLine/20200824120814.jpg' },
      descripcion: 'Laptop gaming de alto rendimiento con tarjeta gráfica dedicada y procesador Intel i7.',
    },
    {
      id: '2',
      titulo: 'Smartphone Pro',
      precio: '$899',
      imagen: require('../../assets/images/aifon.png'), // Imagen local jeee
      descripcion: 'Smartphone de última generación con cámara de 108MP y pantalla AMOLED.',
    },
    {
      id: '3',
      titulo: 'Auriculares Bluetooth',
      precio: '$199',
      imagen: { uri: 'https://pixelstore.com.ar/wp-content/uploads/2020/11/Auricular-Apple.jpg' },
      descripcion: 'Auriculares inalámbricos con cancelación de ruido activa y 30 horas de batería.',
    },
    {
      id: '4',
      titulo: 'Tablet Pro',
      precio: '$599',
      imagen: { uri: 'https://m.media-amazon.com/images/I/61333bImvXL._AC_SL1300_.jpg' },
      descripcion: 'Tablet profesional con pantalla de 12.9 pulgadas y soporte para stylus.',
    },
    {
      id: '5',
      titulo: 'Smartwatch',
      precio: '$349',
      imagen: { uri: 'https://http2.mlstatic.com/D_961488-MLA79316980909_092024-C.jpg' },
      descripcion: 'Reloj inteligente con monitoreo de salud y GPS integrado.',
    },
  ]);

  const [textoBusqueda, setTextoBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [resizeMode, setResizeMode] = useState('cover');
  const [favoritos, setFavoritos] = useState(new Set());

  // Filtrar productos por título
  const productosFiltrados = productos.filter(producto =>
    producto.titulo.toLowerCase().includes(textoBusqueda.toLowerCase())
  );

  // Manejar presión en producto (abrir modal)
  const handlePress = (producto) => {
    setProductoSeleccionado(producto);
    setModalVisible(true);
    setResizeMode('cover'); // Reset resize mode
  };

  // Manejar presión larga (agregar/quitar favorito)
  const handleLongPress = (id) => {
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
  const cambiarResizeMode = (modo) => {
    setResizeMode(modo);
  };

  // Renderizar item de producto
  const renderProducto = ({ item }) => (
    <Pressable
      style={[
        styles.productoContainer,
        favoritos.has(item.id) && styles.productoFavorito
      ]}
      onPress={() => handlePress(item)}
      onLongPress={() => handleLongPress(item.id)}
    >
      <Image source={item.imagen} style={styles.productoImagen} />
      <View style={styles.productoInfo}>
        <Text style={styles.productoTitulo}>{item.titulo}</Text>
        <Text style={styles.productoPrecio}>{item.precio}</Text>
        {favoritos.has(item.id) && (
          <Text style={styles.favoritoIcono}>❤️</Text>
        )}
      </View>
    </Pressable>
  );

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
                  source={productoSeleccionado.imagen}
                  style={styles.modalImagen}
                  resizeMode={resizeMode}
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
});

export default Galeria;