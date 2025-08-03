/**
 * @jest-environment node
 */

// Mock the prisma client
const mockProduct = {
  findMany: jest.fn(),
  findUnique: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

// Create a mock prisma instance
const mockPrisma = {
  product: mockProduct,
};

// Mock the @prisma/client module
jest.mock('@prisma/client', () => {
  return {
    PrismaClient: jest.fn(() => mockPrisma),
  };
});

// Import controllers after mocking
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from './productsController.js';

describe('Products Controller', () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    // Reset mocks before each test
    jest.clearAllMocks();
    
    // Setup default request, response, and next objects
    req = {
      params: {},
      body: {},
    };
    
    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
    
    next = jest.fn();
  });

  describe('getProducts', () => {
    it('should get all products', async () => {
      // Arrange
      const products = [
        { id: 1, name: 'Product 1', price: 10.99, stock: 100 },
        { id: 2, name: 'Product 2', price: 15.99, stock: 50 }
      ];
      mockProduct.findMany.mockResolvedValue(products);

      // Act
      await getProducts(req, res, next);

      // Assert
      expect(mockProduct.findMany).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(products);
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle errors when getting products', async () => {
      // Arrange
      const error = new Error('Database error');
      mockProduct.findMany.mockRejectedValue(error);

      // Act
      await getProducts(req, res, next);

      // Assert
      expect(mockProduct.findMany).toHaveBeenCalledTimes(1);
      expect(next).toHaveBeenCalledWith(error);
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('getProductById', () => {
    it('should get a product by id', async () => {
      // Arrange
      const product = { id: 1, name: 'Product 1', price: 10.99, stock: 100 };
      req.params.id = '1';
      mockProduct.findUnique.mockResolvedValue(product);

      // Act
      await getProductById(req, res, next);

      // Assert
      expect(mockProduct.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(res.json).toHaveBeenCalledWith(product);
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 404 if product not found', async () => {
      // Arrange
      req.params.id = '1';
      mockProduct.findUnique.mockResolvedValue(null);

      // Act
      await getProductById(req, res, next);

      // Assert
      expect(mockProduct.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ message: 'Product not found' });
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle errors when getting product by id', async () => {
      // Arrange
      const error = new Error('Database error');
      req.params.id = '1';
      mockProduct.findUnique.mockRejectedValue(error);

      // Act
      await getProductById(req, res, next);

      // Assert
      expect(mockProduct.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(next).toHaveBeenCalledWith(error);
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('createProduct', () => {
    it('should create a new product', async () => {
      // Arrange
      const product = { id: 1, name: 'Product 1', price: 10.99, stock: 100 };
      req.body = { name: 'Product 1', price: '10.99', stock: '100' };
      mockProduct.create.mockResolvedValue(product);

      // Act
      await createProduct(req, res, next);

      // Assert
      expect(mockProduct.create).toHaveBeenCalledWith({
        data: { name: 'Product 1', price: 10.99, stock: 100 },
      });
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(product);
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle errors when creating product', async () => {
      // Arrange
      const error = new Error('Database error');
      req.body = { name: 'Product 1', price: '10.99', stock: '100' };
      mockProduct.create.mockRejectedValue(error);

      // Act
      await createProduct(req, res, next);

      // Assert
      expect(mockProduct.create).toHaveBeenCalledWith({
        data: { name: 'Product 1', price: 10.99, stock: 100 },
      });
      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('updateProduct', () => {
    it('should update a product', async () => {
      // Arrange
      const product = { id: 1, name: 'Updated Product', price: 15.99, stock: 50 };
      req.params.id = '1';
      req.body = { name: 'Updated Product', price: '15.99', stock: '50' };
      mockProduct.update.mockResolvedValue(product);

      // Act
      await updateProduct(req, res, next);

      // Assert
      expect(mockProduct.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'Updated Product', price: 15.99, stock: 50 },
      });
      expect(res.json).toHaveBeenCalledWith(product);
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle errors when updating product', async () => {
      // Arrange
      const error = new Error('Database error');
      req.params.id = '1';
      req.body = { name: 'Updated Product', price: '15.99', stock: '50' };
      mockProduct.update.mockRejectedValue(error);

      // Act
      await updateProduct(req, res, next);

      // Assert
      expect(mockProduct.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'Updated Product', price: 15.99, stock: 50 },
      });
      expect(next).toHaveBeenCalledWith(error);
      expect(res.json).not.toHaveBeenCalled();
    });
  });

  describe('deleteProduct', () => {
    it('should delete a product', async () => {
      // Arrange
      req.params.id = '1';
      mockProduct.delete.mockResolvedValue();

      // Act
      await deleteProduct(req, res, next);

      // Assert
      expect(mockProduct.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
      expect(next).not.toHaveBeenCalled();
    });

    it('should handle errors when deleting product', async () => {
      // Arrange
      const error = new Error('Database error');
      req.params.id = '1';
      mockProduct.delete.mockRejectedValue(error);

      // Act
      await deleteProduct(req, res, next);

      // Assert
      expect(mockProduct.delete).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
      expect(res.send).not.toHaveBeenCalled();
    });
  });
});