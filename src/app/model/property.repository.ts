import { Observable } from 'rxjs';
import { Property } from './property.model';
import { RestDataSource } from './rest.datasource';
import { Injectable } from '@angular/core';
import { PropertyOrder } from './order.model';
import { log } from 'console';
import { DomSanitizer } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root',
 })
export class PropertyRepositary {
  public properties: Property[] = [];
  private orders: PropertyOrder[] = [];

  constructor(private restDataSource: RestDataSource, 
      private sanitizer: DomSanitizer) {
    restDataSource
      .getProperties()
      .subscribe((property) => (this.properties = property));
    console.log(this.properties);
  }


  // saveOrder(order: PropertyOrder, customerId: number, propertyId: number) {
  //   this.properties.filter(unitsUpdate =>{
  //    if(unitsUpdate.id == propertyId){
  //         unitsUpdate.blockedUnits= unitsUpdate.blockedUnits! + order.noOfUnits!
  //    }
  // })
  //   this.restDataSource.saveOrder(order, customerId, propertyId).subscribe(order => {
  //     this.orders.push(order)
  //   })
  // }

  
  getProperties(): Property[] {
    return this.properties;
  }
  
  saveproperty(property: Property, adminId: number) {
    if (property.id == 0 || property.id == null) {
      return this.restDataSource
        .saveProperty(property, adminId)
        .subscribe((property) => this.properties.push(property));
    } else {
      return this.restDataSource
        .saveProperty(property, adminId)
        .subscribe((property) =>
          this.properties.splice(
            this.properties.findIndex((prop) => prop.id == property.id),
            1,property
          )
        );
    }
    
  }

  // getProperty(id: number): Property  {
  //   return this.properties[
  //     this.properties.findIndex((property) => property.id == id)
  //   ];
  // }
  getProperty(id: number): Property | undefined {
    const numericId = Number(id);
    const property = this.properties.find((property) => property.id === numericId);
    console.log("Found Property:", property);    
    if (property) { 
        if (property.mapUrl) {
            property.sanitizedMapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(property.mapUrl);
        }
        return property;
    }
    console.warn(`Property with ID ${id} not found`);
    return undefined; // Explicitly return undefined when not found
}




  deleteProperty(id: number) {
    return this.restDataSource.deleteProperty(id).subscribe((id) => {
      this.properties.splice(
        this.properties.findIndex((property) => id == property.id),
        1
      );
    });
  }
}
