-- Part 3 — SQL (W3Schools Try-It editor, Northwind sample DB)
-- Find all customer names and countries that used "United Package" as their shipper.

SELECT DISTINCT Customers.CustomerName, Customers.Country
FROM Customers
INNER JOIN Orders ON Customers.CustomerID = Orders.CustomerID
INNER JOIN Shippers ON Orders.ShipperID = Shippers.ShipperID
WHERE Shippers.ShipperName = 'United Package';
