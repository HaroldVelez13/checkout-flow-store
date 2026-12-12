import { err, ok, Result } from 'neverthrow';
import { Money } from '../value-objects/money.vo.js';
import { Stock } from '../value-objects/stock.vo.js';

class ProductDomainError extends Error {
  constructor(public readonly kind: string, message: string) {
    super(message);
    this.name = 'ProductDomainError';
  }
}

export interface ProductProps {
  id?: string;
  name: string;
  description: string;
  category: string;
  price: Money;
  stock: Stock;
  imageUrl: string;
  version?: number;
}

export class Product {
  private _id: string;
  private _name: string;
  private _description: string;
  private _category: string;
  private _price: Money;
  private _stock: Stock;
  private _imageUrl: string;
  private _version: number;

  private constructor(props: ProductProps) {
    this._id = props.id ?? crypto.randomUUID();
    this._name = props.name.trim();
    this._description = props.description.trim();
    this._category = props.category.trim();
    this._price = props.price;
    this._stock = props.stock;
    this._imageUrl = props.imageUrl.trim();
    this._version = props.version ?? 0;
  }

  static create(props: ProductProps): Result<Product, ProductDomainError> {
    if (!props.name || props.name.trim().length === 0) {
      return err(new ProductDomainError('invalid_name', 'Name is required'));
    }
    return ok(new Product(props));
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  get description(): string {
    return this._description;
  }

  get category(): string {
    return this._category;
  }

  get price(): Money {
    return this._price;
  }

  get stock(): Stock {
    return this._stock;
  }

  get imageUrl(): string {
    return this._imageUrl;
  }

  get version(): number {
    return this._version;
  }

  canReserve(qty: number): boolean {
    return this._stock.canReserve(qty);
  }

  isLowStock(threshold: number): boolean {
    return this._stock.isLowStock(threshold);
  }

  reserve(qty: number): Result<void, ProductDomainError> {
    const result = this._stock.reserve(qty);
    if (result.isErr()) {
      return err(new ProductDomainError('insufficient_stock', result.error.message));
    }
    this._stock = result.value;
    return ok(undefined);
  }

  release(qty: number): Result<void, ProductDomainError> {
    const result = this._stock.release(qty);
    if (result.isErr()) {
      return err(new ProductDomainError('invalid_release', result.error.message));
    }
    this._stock = result.value;
    return ok(undefined);
  }

  confirm(qty: number): Result<void, ProductDomainError> {
    const result = this._stock.confirm(qty);
    if (result.isErr()) {
      return err(new ProductDomainError('invalid_confirm', result.error.message));
    }
    this._stock = result.value;
    return ok(undefined);
  }

  decrementStock(qty: number): Result<void, ProductDomainError> {
    if (!Number.isInteger(qty) || qty < 0) {
      return err(
        new ProductDomainError('invalid_quantity', 'Quantity must be a non-negative integer'),
      );
    }
    if (qty > this._stock.value) {
      return err(
        new ProductDomainError('insufficient_stock', 'Insufficient stock available'),
      );
    }
    const stockResult = Stock.create(this._stock.value - qty, this._stock.reservedStock);
    if (stockResult.isErr()) {
      return err(stockResult.error);
    }
    this._stock = stockResult.value;
    return ok(undefined);
  }

  incrementStock(qty: number): Result<void, ProductDomainError> {
    if (!Number.isInteger(qty) || qty < 0) {
      return err(
        new ProductDomainError('invalid_quantity', 'Quantity must be a non-negative integer'),
      );
    }
    const stockResult = Stock.create(this._stock.value + qty, this._stock.reservedStock);
    if (stockResult.isErr()) {
      return err(stockResult.error);
    }
    this._stock = stockResult.value;
    return ok(undefined);
  }
}
